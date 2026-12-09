import { useState } from 'react';
import { calculateDayVolume } from '../utils/routineHelpers';

export const MemberDayCard = ({ routine, onToggleExercise, onReportProgress }) => {
  const [editingId, setEditingId] = useState(null);
  const [weightInput, setWeightInput] = useState('');

  const completedCount = routine.exercises.filter((ex) => ex.completed).length;
  const totalCount = routine.exercises.length;
  const dayVolume = calculateDayVolume(routine.exercises);

  const openEditor = (e, ex) => {
    e.stopPropagation();
    setEditingId(ex.id);
    setWeightInput(String(ex.actualWeight ?? ex.weight ?? ''));
  };

  const handleSaveWeight = async (e, exId) => {
    e.stopPropagation();
    const parsed = parseFloat(weightInput);
    if (isNaN(parsed) || parsed < 0) return;
    await onReportProgress(routine.week, routine.day, exId, parsed);
    setEditingId(null);
  };

  return (
    <div className="day-card">
      <div className="day-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{routine.day}</span>
        <span style={{ fontSize: '0.85rem', opacity: 0.9 }}>
          {completedCount}/{totalCount} hechos · {dayVolume} kg
        </span>
      </div>

      <ul className="exercise-list">
        {routine.exercises.map((ex) => (
          <li
            key={ex.id}
            className={`exercise-item ${ex.completed ? 'completed' : ''}`}
            onClick={() => editingId !== ex.id && onToggleExercise(routine.week, routine.day, ex.id)}
          >
            <input
              type="checkbox"
              checked={ex.completed}
              readOnly
              className="checkbox-custom"
            />
            <div className="exercise-details">
              <span className="ex-name">{ex.name}</span>
              <span className="ex-meta">
                {ex.sets} series de {ex.reps} reps | Objetivo: <strong>{ex.weight}kg</strong>
              </span>
              {ex.actualWeight !== null && ex.actualWeight !== undefined && (
                <span className="progress-text">Registrado: {ex.actualWeight}kg</span>
              )}
            </div>

            {editingId === ex.id ? (
              <div
                onClick={(e) => e.stopPropagation()}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  style={{ width: '68px', padding: '4px 6px', borderRadius: '6px' }}
                  autoFocus
                />
                <button
                  type="button"
                  className="btn-report"
                  onClick={(e) => handleSaveWeight(e, ex.id)}
                >
                  OK
                </button>
                <button
                  type="button"
                  className="btn-report"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingId(null);
                  }}
                >
                  ✗
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-report"
                onClick={(e) => openEditor(e, ex)}
              >
                Modificar
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};