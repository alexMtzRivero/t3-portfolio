"use client";

import React from 'react';

interface RoomSelectorProps {
  roomId: string;
  setRoomId: (roomId: string) => void;
  disabled: boolean;
}

export function RoomSelector({ roomId, setRoomId, disabled }: RoomSelectorProps) {
  const generateRoomId = () => {
    const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomId(randomId);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-primary-900 mb-4">
        Join a Call Room
      </h2>
      
      <div className="flex gap-4">
        <input
          type="text"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          placeholder="Enter room ID or generate one"
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          disabled={disabled}
        />
        <button
          onClick={generateRoomId}
          disabled={disabled}
          className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          Generate ID
        </button>
      </div>
      
      <p className="text-sm text-gray-600">
        Share the room ID with the person you want to call. Both users need to use the same room ID.
      </p>
    </div>
  );
}
