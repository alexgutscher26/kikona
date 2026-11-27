/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useCallback, useRef } from 'react';
import { announce } from '../../../utils/announce';

export const OptionsContext = createContext();

export function OptionsProvider({ children }) {
  const [languagePreset, setLanguagePresetState] = useState('JS'); // 'JS' | 'TS'
  const [stylePreset, setStylePresetState] = useState('CSS'); // 'CSS' | 'TW'
  const languageRef = useRef(languagePreset);
  const styleRef = useRef(stylePreset);

  useEffect(() => {
    languageRef.current = languagePreset;
  }, [languagePreset]);

  useEffect(() => {
    styleRef.current = stylePreset;
  }, [stylePreset]);

  const setLanguagePreset = useCallback(next => {
    const value = typeof next === 'function' ? next(languageRef.current) : next;
    setLanguagePresetState(value);
    announce(`Language preset: ${value === 'TS' ? 'TypeScript' : 'JavaScript'}`);
  }, []);

  const setStylePreset = useCallback(next => {
    const value = typeof next === 'function' ? next(styleRef.current) : next;
    setStylePresetState(value);
    announce(`Styling preset: ${value === 'TW' ? 'Tailwind' : 'CSS'}`);
  }, []);

  useEffect(() => {
    const storedLang = localStorage.getItem('preferredLanguage');
    const storedStyle = localStorage.getItem('preferredStyle');
    if (storedLang === 'JS' || storedLang === 'TS') setLanguagePresetState(storedLang);
    if (storedStyle === 'CSS' || storedStyle === 'TW') setStylePresetState(storedStyle);
  }, []);

  useEffect(() => {
    localStorage.setItem('preferredLanguage', languagePreset);
  }, [languagePreset]);
  useEffect(() => {
    localStorage.setItem('preferredStyle', stylePreset);
  }, [stylePreset]);

  const toggleLanguage = useCallback(() => {
    setLanguagePreset(prev => (prev === 'JS' ? 'TS' : 'JS'));
  }, [setLanguagePreset]);
  const toggleStyle = useCallback(() => {
    setStylePreset(prev => (prev === 'CSS' ? 'TW' : 'CSS'));
  }, [setStylePreset]);

  return (
    <OptionsContext.Provider
      value={{
        languagePreset,
        setLanguagePreset,
        stylePreset,
        setStylePreset,
        toggleLanguage,
        toggleStyle
      }}
    >
      {children}
    </OptionsContext.Provider>
  );
}
