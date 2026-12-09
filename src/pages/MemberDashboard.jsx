import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;

    const loadMyRoutines = async () => {
      setLoading(true);
      try {
        const flatRoutines = await api.getUserRoutines(user.id);
        setMyRoutines(groupRoutinesByWeekAndDay(flatRoutines));
      } catch (err) {
        toast.error(err.message || 'Error al cargar tus rutinas');
      } finally {
        setLoading(false);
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
      toast.error(err.message || 'No se pudo actualizar el estado del ejercicio');
    }
  };

  const handleReportProgress = async (week, day, exerciseId, parsedWeight) => {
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
      toast.success('Peso registrado');
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar el peso registrado');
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
        {loading ? (
          <div className="empty-state-container">
            <h2>Cargando tu rutina...</h2>
          </div>
        ) : weekRoutines.length > 0 ? (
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