import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

function shuffleArray(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function QuestionCard({ data, current, total, onAnswer }) {
  const [shuffled, setShuffled] = useState(() => {
    const incorrectAnswers = Array.isArray(data.incorrect_answers) ? data.incorrect_answers : [];
    return shuffleArray([data.correct_answer, ...incorrectAnswers]);
  });
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);

  const handleClick = (answer) => {
    setSelected(answer);
    setShowResult(true);

    setTimeout(() => {
      onAnswer(answer);
      setSelected(null);
      setShowResult(false);
      const incorrectAnswers = Array.isArray(data.incorrect_answers) ? data.incorrect_answers : [];
      setShuffled(shuffleArray([data.correct_answer, ...incorrectAnswers]));
    }, 2000);
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={current}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.6 }}
        className="bg-slate-800 p-8 rounded-2xl shadow-xl text-center relative overflow-hidden"
      >
        <motion.h2
          className="text-2xl font-bold mb-6 text-white"
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          Round {current + 1} of {total}
        </motion.h2>

        <motion.p
          className="text-lg text-slate-200 mb-8"
          dangerouslySetInnerHTML={{ __html: data.question }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        />

        <div className="grid grid-cols-1 gap-4">
          {shuffled.map((answer, idx) => {
            const isCorrect = answer === data.correct_answer;
            const isWrong = selected === answer && !isCorrect;

            return (
              <motion.button
                key={idx}
                onClick={() => handleClick(answer)}
                disabled={!!selected}
                className={`px-6 py-4 rounded-xl font-semibold text-lg shadow-md
                  ${
                    selected
                      ? isCorrect
                        ? "bg-green-500 text-white"
                        : isWrong
                        ? "bg-red-500 text-white"
                        : "bg-slate-700 text-slate-300"
                      : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
                whileTap={{ scale: 0.9 }}
                animate={
                  showResult && isCorrect
                    ? { scale: [1, 1.1, 1], boxShadow: "0 0 25px #22c55e" }
                    : showResult && isWrong
                    ? { x: [-8, 8, -8, 8, 0] }
                    : {}
                }
                transition={{ duration: 0.5 }}
                dangerouslySetInnerHTML={{ __html: answer }}
              />
            );
          })}
        </div>

        {showResult && selected === data.correct_answer && (
          <motion.div
            className="absolute inset-0 bg-green-500/20 rounded-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.5 }}
          />
        )}

        {showResult && selected !== data.correct_answer && (
          <motion.div
            className="absolute inset-0 bg-red-600/20 rounded-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.5 }}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export default QuestionCard;
