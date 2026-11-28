import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';

export default function AdaptiveQuiz({ data, onComplete }) {
  const userName = useGameStore((state) => state.userName);
  const setMentorState = useGameStore((state) => state.setMentorState);

  const [streak, setStreak] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [answerState, setAnswerState] = useState('unanswered'); // 'unanswered' | 'correct' | 'wrong'

  const displayName = userName.trim() || 'Developer';
  const currentQuestion = data.questions[questionIndex];
  const streakComplete = streak >= data.requiredStreak;

  const speakerColor =
    currentQuestion.speaker === 'hana' ? palette.mauve : palette.yellow;

  const handleSelectOption = (optionId) => {
    if (answerState !== 'unanswered') return;
    setSelectedOptionId(optionId);

    if (optionId === currentQuestion.correctOptionId) {
      setStreak((prev) => prev + 1);
      setAnswerState('correct');
      setMentorState('happy');
    } else {
      setStreak(0);
      setAnswerState('wrong');
      setMentorState('hint');
    }
  };

  const handleNextQuestion = () => {
    setQuestionIndex((prev) => (prev + 1) % data.questions.length);
    setSelectedOptionId(null);
    setAnswerState('unanswered');
    setMentorState('idle');
  };

  return (
    <div dir="rtl" className="flex h-full w-full flex-col justify-between p-4 sm:p-5">
      <div
        className="w-full rounded-2xl border p-4 shadow-xl sm:p-5"
        style={{
          backgroundColor: `${palette.base}e6`,
          borderColor: `${palette.surface2}80`,
          color: palette.text,
        }}
      >
        {/* Header & Streak Bar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold sm:text-lg" style={{ color: palette.text }}>
            {data.title}
          </h2>

          <div
            className="flex items-center gap-2 rounded-full border px-3 py-1"
            style={{
              backgroundColor: palette.crust,
              borderColor: streakComplete ? palette.green : palette.surface2,
            }}
          >
            <span className="text-xs font-semibold" style={{ color: palette.subtext }}>
              Streak:
            </span>
            <div className="flex items-center gap-1">
              {Array.from({ length: data.requiredStreak }).map((_, idx) => (
                <span
                  key={idx}
                  className="h-2.5 w-2.5 rounded-full transition"
                  style={{
                    backgroundColor:
                      idx < streak ? palette.green : palette.surface1,
                  }}
                />
              ))}
            </div>
            <span
              className="text-xs font-bold tabular-nums"
              style={{ color: streakComplete ? palette.green : palette.sky }}
            >
              {streak} / {data.requiredStreak} إجابات صحيحة متتالية
            </span>
          </div>
        </div>

        {/* Question Card */}
        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor: `${palette.mantle}cc`,
            borderColor: palette.surface1,
          }}
        >
          <span
            className="mb-2 inline-block rounded-full border px-3 py-0.5 text-xs font-bold"
            style={{
              backgroundColor: `${speakerColor}22`,
              borderColor: `${speakerColor}66`,
              color: speakerColor,
            }}
          >
            {currentQuestion.speakerName}
          </span>

          <p className="text-sm font-semibold leading-relaxed sm:text-base" style={{ color: palette.text }}>
            {currentQuestion.question.replaceAll('{userName}', displayName)}
          </p>

          <div className="mt-3 space-y-2">
            {currentQuestion.options.map((opt) => {
              const isSelected = selectedOptionId === opt.id;
              const isCorrectOpt = opt.id === currentQuestion.correctOptionId;

              let borderColor = palette.surface2;
              let bgColor = `${palette.surface0}b3`;
              let textColor = palette.text;

              if (answerState !== 'unanswered') {
                if (isCorrectOpt) {
                  borderColor = palette.green;
                  bgColor = `${palette.green}22`;
                  textColor = palette.green;
                } else if (isSelected) {
                  borderColor = palette.red;
                  bgColor = `${palette.red}22`;
                  textColor = palette.red;
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={answerState !== 'unanswered'}
                  onClick={() => handleSelectOption(opt.id)}
                  className="w-full cursor-pointer rounded-xl border px-4 py-2.5 text-right text-xs font-medium transition hover:opacity-90 disabled:cursor-default sm:text-sm"
                  style={{
                    backgroundColor: bgColor,
                    borderColor,
                    color: textColor,
                  }}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback & Navigation */}
        {answerState === 'correct' && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p
              className="flex-1 rounded-xl border px-3.5 py-2 text-xs leading-relaxed sm:text-sm"
              style={{
                backgroundColor: `${palette.green}1f`,
                borderColor: palette.green,
                color: palette.green,
              }}
            >
              {currentQuestion.successReply.replaceAll('{userName}', displayName)}
            </p>

            {streakComplete ? (
              <button
                type="button"
                onClick={onComplete}
                className="cursor-pointer rounded-xl px-5 py-2.5 text-xs font-bold shadow-lg transition hover:opacity-90 sm:text-sm"
                style={{
                  background: `linear-gradient(135deg, ${palette.green}, ${palette.sky})`,
                  color: palette.crust,
                }}
              >
                الانتقال للمحطة 3
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextQuestion}
                className="cursor-pointer rounded-xl px-5 py-2.5 text-xs font-bold shadow-lg transition hover:opacity-90 sm:text-sm"
                style={{
                  backgroundColor: palette.blue,
                  color: palette.crust,
                }}
              >
                السؤال التالي
              </button>
            )}
          </div>
        )}

        {answerState === 'wrong' && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p
              className="flex-1 rounded-xl border px-3.5 py-2 text-xs leading-relaxed sm:text-sm"
              style={{
                backgroundColor: `${palette.yellow}1f`,
                borderColor: palette.yellow,
                color: palette.yellow,
              }}
            >
              {currentQuestion.hint.replaceAll('{userName}', displayName)}
            </p>

            <button
              type="button"
              onClick={handleNextQuestion}
              className="cursor-pointer rounded-xl px-5 py-2.5 text-xs font-bold shadow-lg transition hover:opacity-90 sm:text-sm"
              style={{
                backgroundColor: palette.yellow,
                color: palette.crust,
              }}
            >
              حاولي بسؤال تاني
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
