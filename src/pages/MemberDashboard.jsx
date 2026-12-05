import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { groupRoutinesByWeekAndDay } from '../utils/routineHelpers';
import { WeekSelector } from '../components/WeekSelector';
import { MemberDayCard } from '../components/MemberDayCard';
import './MemberDashboard.css';

export const MemberDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [myRoutines, setMyRoutines] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState(1);

  useEffect(() => {
    if (!user?.id) return;

    const loadMyRoutines = async () => {
      try {
        const flatRoutines = await api.getUserRoutines(user.id);
        setMyRoutines(groupRoutinesByWeekAndDay(flatRoutines));
      } catch (err) {
        alert(err.message || 'Error al cargar tus rutinas');
      }
    };

    loadMyRoutines();
  }, [user?.id]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleExercise = async (week, day, exerciseId) => {
    const routine = myRoutines.find((r) => r.week === week && r.day === day);
    const targetEx = routine?.exercises.find((ex) => ex.id === exerciseId);
    if (!targetEx) return;

    const nextCompleted = !targetEx.completed;

    try {
      await api.updateProgress(exerciseId, { completed: nextCompleted });

      setMyRoutines((prev) =>
        prev.map((r) => {
          if (r.week === week && r.day === day) {
            return {
              ...r,
              exercises: r.exercises.map((ex) =>
                ex.id === exerciseId ? { ...ex, completed: nextCompleted } : ex
              ),
            };
          }
          return r;
        })
      );
    } catch (err) {
      alert(err.message || 'No se pudo actualizar el estado del ejercicio');
    }
  };

  const handleReportProgress = async (e, week, day, exerciseId) => {
    e.stopPropagation();
    const actualWeight = prompt('¿Cuánto peso levantaste realmente? (kg):');
    if (!actualWeight || isNaN(actualWeight)) return;

    const parsedWeight = parseFloat(actualWeight);

    try {
      await api.updateProgress(exerciseId, {
        actualWeight: parsedWeight,
        completed: true,
      });

      setMyRoutines((prev) =>
        prev.map((r) => {
          if (r.week === week && r.day === day) {
            return {
              ...r,
              exercises: r.exercises.map((ex) =>
                ex.id === exerciseId
                  ? { ...ex, actualWeight: parsedWeight, completed: true }
                  : ex
              ),
            };
          }
          return r;
        })
      );
    } catch (err) {
      alert(err.message || 'No se pudo guardar el peso registrado');
    }
  };

  const weekRoutines = myRoutines.filter((r) => r.week === selectedWeek);

  return (
    <div className="member-layout">
      <header className="member-header">
        <div>
          <h1>Mi Entrenamiento</h1>
          <p>
            ¡A romperla hoy, <strong>{user?.name}</strong>!
          </p>
        </div>
        <button onClick={handleLogout} className="logout-btn-member">
          Salir
        </button>
      </header>

      <WeekSelector
        selectedWeek={selectedWeek}
        onSelectWeek={setSelectedWeek}
        prefix="Semana"
        variant="member"
      />

      <main>
        {weekRoutines.length > 0 ? (
          <div className="routine-grid">
            {weekRoutines.map((routine) => (
              <MemberDayCard
                key={`${routine.week}-${routine.day}`}
                routine={routine}
                onToggleExercise={toggleExercise}
                onReportProgress={handleReportProgress}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state-container">
            <h2>Semana libre.</h2>
            <p>Aún no tenés rutinas asignadas para la Semana {selectedWeek}.</p>
          </div>
        )}
      </main>
    </div>
  );
};