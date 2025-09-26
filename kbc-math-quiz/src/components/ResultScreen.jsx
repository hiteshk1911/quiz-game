import React from 'react';
import { motion } from 'framer-motion';

export default function ResultScreen({ title, message, onRestart }) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-slate-800 p-8 rounded-2xl text-center"
    >
      <h2 className="text-3xl font-bold mb-2">{title}</h2>
      <p className="text-slate-300 mb-6">{message}</p>
      <div className="flex justify-center gap-4">
        <button
          onClick={onRestart}
          className="px-6 py-3 rounded-lg bg-emerald-500 font-semibold"
        >
          Play Again
        </button>
        <a href="/" className="px-6 py-3 rounded-lg bg-slate-700">
          Home
        </a>
      </div>
    </motion.div>
  );
}