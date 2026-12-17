import React, { useState } from 'react';
import { loadState, saveState } from '../storage';

interface Props {
  onComplete: () => void;
}

export const ClientOnboarding: React.FC<Props> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && phone.trim()) {
      const state = loadState();
      saveState({ 
        ...state, 
        client: { name: name.trim(), phone: phone.trim() } 
      });
      onComplete();
    }
  };

  const inputStyle: React.CSSProperties = { height: '44px', padding: '0 10px' };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px' }}>
      <h2>Вход</h2>
      <label htmlFor="name">Имя</label>
      <input
        id="name"
        type="text"
        placeholder="Имя"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={inputStyle}
        required
      />
      <label htmlFor="phone">Телефон</label>
      <input
        id="phone"
        type="tel"
        placeholder="Телефон"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        style={inputStyle}
        required
      />
      <button type="submit" style={{ height: '44px', cursor: 'pointer' }}>
        Войти
      </button>
    </form>
  );
};
