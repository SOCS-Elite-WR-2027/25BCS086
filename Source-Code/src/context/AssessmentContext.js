import React, { createContext, useContext, useEffect, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

const AssessmentContext = createContext(null);

const initialState = {
  assessments: [],
  isLoading: false,
};

function assessmentReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'LOAD_ASSESSMENTS':
      return { ...state, assessments: action.payload, isLoading: false };
    case 'ADD_ASSESSMENT': {
      const exists = state.assessments.some((a) => a.id === action.payload.id);
      if (exists) return state;
      return {
        ...state,
        assessments: [action.payload, ...state.assessments],
      };
    }
    case 'CLEAR_ASSESSMENTS':
      return { ...state, assessments: [], isLoading: false };
    default:
      return state;
  }
}

export function AssessmentProvider({ children }) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(assessmentReducer, initialState);

  const storageKey = user ? `@burnoutradar_assessments_${user.id}` : null;

  useEffect(() => {
    let mounted = true;
    async function loadUserAssessments() {
      if (!storageKey) {
        dispatch({ type: 'CLEAR_ASSESSMENTS' });
        return;
      }
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        const parsed = raw ? JSON.parse(raw) : [];
        if (mounted) {
          dispatch({
            type: 'LOAD_ASSESSMENTS',
            payload: Array.isArray(parsed) ? parsed : [],
          });
        }
      } catch (err) {
        console.warn('Failed to load assessments:', err);
        if (mounted) {
          dispatch({ type: 'LOAD_ASSESSMENTS', payload: [] });
        }
      }
    }
    loadUserAssessments();
    return () => {
      mounted = false;
    };
  }, [storageKey]);

  async function addAssessment(assessment) {
    if (!storageKey) return null;
    const entry = {
      ...assessment,
      id: assessment.id || `assess_${Date.now()}`,
      date: assessment.date || new Date().toISOString(),
    };
    dispatch({ type: 'ADD_ASSESSMENT', payload: entry });
    try {
      const updated = [entry, ...state.assessments];
      await AsyncStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (err) {
      console.warn('Failed to save assessment:', err);
    }
    return entry;
  }

  return (
    <AssessmentContext.Provider
      value={{
        assessments: state.assessments,
        isLoading: state.isLoading,
        addAssessment,
      }}
    >
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessments() {
  const ctx = useContext(AssessmentContext);
  if (!ctx) {
    throw new Error('useAssessments must be used within an AssessmentProvider');
  }
  return ctx;
}
