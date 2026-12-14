import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_MATERIALS,
  INITIAL_LINK_PARAMS,
  ACADEMIC_PRESETS,
  calculateLinkBudget,
} from '../utils/rfCalculations';

const STORAGE_KEYS = {
  LAST_PARAMS: '@wifimetrics:last_params_v1',
  CUSTOM_MATERIALS: '@wifimetrics:custom_materials_v1',
  SAVED_LINKS: '@wifimetrics:saved_links_v1',
};

const LinkBudgetContext = createContext(null);

export function LinkBudgetProvider({ children }) {
  const [params, setParams] = useState(INITIAL_LINK_PARAMS);
  const [customMaterials, setCustomMaterials] = useState([]);
  const [savedLinks, setSavedLinks] = useState([]);
  const [activePresetId, setActivePresetId] = useState('ejemplo09');
  const [isHydrated, setIsHydrated] = useState(false);
  // Versión incremental para sincronizar campos de texto al cargar presets o enlaces guardados
  const [syncVersion, setSyncVersion] = useState(0);

  // Hidratación inicial desde AsyncStorage
  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      try {
        const [rawParams, rawMaterials, rawSaved] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.LAST_PARAMS),
          AsyncStorage.getItem(STORAGE_KEYS.CUSTOM_MATERIALS),
          AsyncStorage.getItem(STORAGE_KEYS.SAVED_LINKS),
        ]);

        if (!mounted) return;

        if (rawParams) {
          const parsed = JSON.parse(rawParams);
          if (parsed && typeof parsed === 'object') {
            setParams((prev) => ({
              ...prev,
              ...parsed,
              obstacleCounts: parsed.obstacleCounts || {},
            }));
            setActivePresetId(null);
            setSyncVersion((v) => v + 1);
          }
        }
        if (rawMaterials) {
          const parsedMats = JSON.parse(rawMaterials);
          if (Array.isArray(parsedMats)) {
            setCustomMaterials(parsedMats);
          }
        }
        if (rawSaved) {
          const parsedSaved = JSON.parse(rawSaved);
          if (Array.isArray(parsedSaved)) {
            setSavedLinks(parsedSaved);
          }
        }
      } catch (err) {
        console.warn('Error hidratando datos de WiFiMetrics:', err);
      } finally {
        if (mounted) setIsHydrated(true);
      }
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  // Persistencia automática del último cálculo
  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(STORAGE_KEYS.LAST_PARAMS, JSON.stringify(params)).catch((err) =>
      console.warn('Error guardando parámetros:', err)
    );
  }, [params, isHydrated]);

  // Persistencia de materiales personalizados
  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_MATERIALS, JSON.stringify(customMaterials)).catch((err) =>
      console.warn('Error guardando materiales personalizados:', err)
    );
  }, [customMaterials, isHydrated]);

  // Persistencia de enlaces guardados
  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(STORAGE_KEYS.SAVED_LINKS, JSON.stringify(savedLinks)).catch((err) =>
      console.warn('Error guardando historial de enlaces:', err)
    );
  }, [savedLinks, isHydrated]);

  const materials = useMemo(
    () => [...DEFAULT_MATERIALS, ...customMaterials],
    [customMaterials]
  );

  const result = useMemo(
    () => calculateLinkBudget(params, materials),
    [params, materials]
  );

  const updateParam = useCallback((key, value) => {
    setActivePresetId(null);
    setParams((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const updateMultipleParams = useCallback((patch, shouldSyncInputs = false) => {
    setActivePresetId(null);
    setParams((prev) => ({
      ...prev,
      ...patch,
    }));
    if (shouldSyncInputs) {
      setSyncVersion((v) => v + 1);
    }
  }, []);

  const adjustObstacleCount = useCallback((materialId, delta) => {
    setActivePresetId(null);
    setParams((prev) => {
      const current = Number(prev.obstacleCounts?.[materialId] || 0);
      const next = Math.max(0, Math.min(50, current + delta));
      const nextCounts = { ...(prev.obstacleCounts || {}) };
      if (next === 0) {
        delete nextCounts[materialId];
      } else {
        nextCounts[materialId] = next;
      }
      return {
        ...prev,
        obstacleCounts: nextCounts,
      };
    });
  }, []);

  const resetObstacles = useCallback(() => {
    setActivePresetId(null);
    setParams((prev) => ({
      ...prev,
      obstacleCounts: {},
    }));
  }, []);

  const addCustomMaterial = useCallback((name, lossDb) => {
    const cleanName = String(name || '').trim();
    const numericLoss = Math.abs(Number(lossDb));
    if (!cleanName || !Number.isFinite(numericLoss) || numericLoss <= 0) {
      return { ok: false, error: 'Ingresá un nombre y una pérdida mayor a 0 dB.' };
    }
    const newMat = {
      id: `custom_${Date.now()}`,
      name: cleanName,
      lossDb: Number(numericLoss.toFixed(2)),
      icon: 'construct-outline',
      isCustom: true,
    };
    setCustomMaterials((prev) => [...prev, newMat]);
    return { ok: true, material: newMat };
  }, []);

  const removeCustomMaterial = useCallback((materialId) => {
    setCustomMaterials((prev) => prev.filter((m) => m.id !== materialId));
    setParams((prev) => {
      const nextCounts = { ...(prev.obstacleCounts || {}) };
      delete nextCounts[materialId];
      return { ...prev, obstacleCounts: nextCounts };
    });
  }, []);

  const loadPreset = useCallback((presetKey) => {
    const preset = ACADEMIC_PRESETS[presetKey];
    if (!preset) return;
    setParams({
      ...preset.params,
      obstacleCounts: { ...(preset.params.obstacleCounts || {}) },
    });
    setActivePresetId(presetKey);
    setSyncVersion((v) => v + 1);
  }, []);

  const saveCurrentLink = useCallback(
    (name) => {
      if (!result.valid) {
        return { ok: false, error: 'Corregí los parámetros inválidos antes de guardar.' };
      }
      const label =
        String(name || '').trim() ||
        `Enlace ${params.frequencyGhz} GHz · ${params.distance} ${params.distanceUnit}`;

      const entry = {
        id: `link_${Date.now()}`,
        name: label,
        createdAt: new Date().toISOString(),
        params: {
          ...params,
          obstacleCounts: { ...(params.obstacleCounts || {}) },
        },
        summary: {
          rssiDbm: Number(result.rssiDbm.toFixed(2)),
          fsplDb: Number(result.fsplDb.toFixed(2)),
          marginDb: Number(result.marginDb.toFixed(2)),
          isViable: result.isViable,
          frequencyGhz: params.frequencyGhz,
          distance: params.distance,
          distanceUnit: params.distanceUnit,
        },
      };

      setSavedLinks((prev) => [entry, ...prev].slice(0, 30));
      return { ok: true, entry };
    },
    [params, result]
  );

  const loadSavedLink = useCallback((entry) => {
    if (!entry?.params) return;
    setParams({
      ...INITIAL_LINK_PARAMS,
      ...entry.params,
      obstacleCounts: { ...(entry.params.obstacleCounts || {}) },
    });
    setActivePresetId(null);
    setSyncVersion((v) => v + 1);
  }, []);

  const deleteSavedLink = useCallback((id) => {
    setSavedLinks((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      params,
      materials,
      customMaterials,
      savedLinks,
      result,
      activePresetId,
      isHydrated,
      syncVersion,
      updateParam,
      updateMultipleParams,
      adjustObstacleCount,
      resetObstacles,
      addCustomMaterial,
      removeCustomMaterial,
      loadPreset,
      saveCurrentLink,
      loadSavedLink,
      deleteSavedLink,
    }),
    [
      params,
      materials,
      customMaterials,
      savedLinks,
      result,
      activePresetId,
      isHydrated,
      syncVersion,
      updateParam,
      updateMultipleParams,
      adjustObstacleCount,
      resetObstacles,
      addCustomMaterial,
      removeCustomMaterial,
      loadPreset,
      saveCurrentLink,
      loadSavedLink,
      deleteSavedLink,
    ]
  );

  return <LinkBudgetContext.Provider value={value}>{children}</LinkBudgetContext.Provider>;
}

export function useLinkBudget() {
  const ctx = useContext(LinkBudgetContext);
  if (!ctx) {
    throw new Error('useLinkBudget debe usarse dentro de un LinkBudgetProvider');
  }
  return ctx;
}
