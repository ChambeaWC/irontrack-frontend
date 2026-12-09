import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { groupRoutinesByWeekAndDay } from '../utils/routineHelpers';
import { AdminSidebar } from '../components/AdminSidebar';
import { ExerciseAssignmentForm } from '../components/ExerciseAssignmentForm';
import { WeekSelector } from '../components/WeekSelector';
import { AdminRoutineCard } from '../components/AdminRoutineCard';
import { ConfirmModal } from '../components/ConfirmModal';
import './AdminDashboard.css';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [members, setMembers] = useState([]);
  const [searchMember, setSearchMember] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);

  const [routinesState, setRoutinesState] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [selectedWeekFilter, setSelectedWeekFilter] = useState(1);

  const [loadingRoutines, setLoadingRoutines] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const [assignMode, setAssignMode] = useState('all');
  const [targetWeek, setTargetWeek] = useState(1);
  const [newDay, setNewDay] = useState('Lunes');
  const [selectedExId, setSelectedExId] = useState('');
  const [newSets, setNewSets] = useState('');
  const [newReps, setNewReps] = useState('');
  const [newWeight, setNewWeight] = useState('');

  // Sobrecarga Progresiva
  const [autoProgress, setAutoProgress] = useState(false);
  const [progReps, setProgReps] = useState(0);
  const [progWeight, setProgWeight] = useState(0);
  const [progWeightType, setProgWeightType] = useState('kg');

  const [editingEx, setEditingEx] = useState(null);
  const [editTargetWeek, setEditTargetWeek] = useState(1);
  const [newCatalogExName, setNewCatalogExName] = useState('');

  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberUser, setNewMemberUser] = useState('');
  const [newMemberPassword, setNewMemberPassword] = useState('');

  // Cargar socios y catálogo al entrar
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [membersData, exercisesData] = await Promise.all([
          api.getMembers(),
          api.getExercises(),
        ]);
        setMembers(membersData);
        setCatalog(exercisesData);
      } catch (err) {
        toast.error(err.message || 'Error al cargar los datos iniciales');
      }
    };

    loadInitialData();
  }, []);

  // Cargar rutinas del socio seleccionado
  const fetchMemberRoutines = useCallback(async (memberId) => {
    setLoadingRoutines(true);
    try {
      const flatRoutines = await api.getUserRoutines(memberId);
      setRoutinesState(groupRoutinesByWeekAndDay(flatRoutines));
    } catch (err) {
      toast.error(err.message || 'Error al cargar las rutinas del socio');
    } finally {
      setLoadingRoutines(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedMember) {
      setRoutinesState([]);
      return;
    }
    fetchMemberRoutines(selectedMember.id);
  }, [selectedMember, fetchMemberRoutines]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    try {
      const created = await api.createMember({
        name: newMemberName.trim(),
        username: newMemberUser.trim(),
        password: newMemberPassword,
      });
      setMembers((prev) => [...prev, created]);
      setNewMemberName('');
      setNewMemberUser('');
      setNewMemberPassword('');
      toast.success('Socio creado correctamente');
    } catch (err) {
      toast.error(err.message || 'No se pudo crear el socio');
    }
  };

  const handleDeleteMember = (member) => {
    setConfirmDialog({
      title: 'Eliminar socio',
      message: `¿Seguro que querés eliminar a ${member.name} y todas sus rutinas?`,
      onConfirm: async () => {
        try {
          await api.deleteMember(member.id);
          setMembers((prev) => prev.filter((m) => m.id !== member.id));
          if (selectedMember?.id === member.id) setSelectedMember(null);
          toast.success('Socio eliminado');
        } catch (err) {
          toast.error(err.message || 'No se pudo eliminar el socio');
        } finally {
          setConfirmDialog(null);
        }
      },
    });
  };

  const handleCreateToCatalog = async (e) => {
    e.preventDefault();
    const trimmed = newCatalogExName.trim();
    if (!trimmed) return;

    try {
      const created = await api.createExercise(trimmed);
      setCatalog((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCatalogExName('');
      toast.success('Ejercicio agregado al catálogo');
    } catch (err) {
      toast.error(err.message || 'No se pudo agregar el ejercicio al catálogo');
    }
  };

  const handleDeleteCatalogExercise = (exercise) => {
    setConfirmDialog({
      title: 'Eliminar del catálogo',
      message: `¿Borrar "${exercise.name}" del catálogo global?`,
      onConfirm: async () => {
        try {
          await api.deleteExercise(exercise.id);
          setCatalog((prev) => prev.filter((c) => c.id !== exercise.id));
          if (selectedMember) {
            await fetchMemberRoutines(selectedMember.id);
          }
          toast.success('Ejercicio eliminado del catálogo');
        } catch (err) {
          toast.error(err.message || 'No se pudo eliminar el ejercicio');
        } finally {
          setConfirmDialog(null);
        }
      },
    });
  };

  const resetForm = () => {
    setSelectedExId('');
    setNewSets('');
    setNewReps('');
    setNewWeight('');
    setEditingEx(null);
    setAutoProgress(false);
    setProgReps(0);
    setProgWeight(0);
    setProgWeightType('kg');
  };

  const handleSaveExercise = async (e) => {
    e.preventDefault();
    if (!selectedMember || !selectedExId) return;

    const exerciseId = parseInt(selectedExId, 10);
    const sets = parseInt(newSets, 10) || 1;
    const reps = parseInt(newReps, 10) || 1;
    const weight = parseFloat(newWeight) || 0;

    try {
      if (editingEx) {
        await api.updateRoutine(editingEx.id, {
          exerciseId,
          day: newDay,
          sets,
          reps,
          weight,
        });
        toast.success('Ejercicio actualizado');
      } else {
        await api.createRoutine({
          userId: selectedMember.id,
          exerciseId,
          day: newDay,
          sets,
          reps,
          weight,
          assignMode,
          week: targetWeek,
          autoProgress,
          progReps: parseInt(progReps, 10) || 0,
          progWeight: parseFloat(progWeight) || 0,
          progWeightType,
        });

        if (assignMode === 'single') {
          setSelectedWeekFilter(targetWeek);
        }
        toast.success('Rutina guardada correctamente');
      }

      await fetchMemberRoutines(selectedMember.id);
      resetForm();
    } catch (err) {
      toast.error(err.message || 'Error al guardar el ejercicio');
    }
  };

  const loadExerciseToEdit = (routine, ex) => {
    setEditTargetWeek(routine.week);
    setNewDay(routine.day);
    const catalogEx = catalog.find((c) => c.id === ex.catalogId || c.name === ex.name);
    setSelectedExId(catalogEx ? String(catalogEx.id) : '');
    setNewSets(ex.sets);
    setNewReps(ex.reps);
    setNewWeight(ex.weight);
    setEditingEx(ex);
  };

  const handleDeleteExercise = (routine, exId) => {
    setConfirmDialog({
      title: 'Eliminar ejercicio',
      message: `¿Borrar este ejercicio del día ${routine.day} (Semana ${routine.week})?`,
      onConfirm: async () => {
        try {
          await api.deleteRoutine(exId);
          await fetchMemberRoutines(selectedMember.id);
          toast.success('Ejercicio eliminado de la rutina');
        } catch (err) {
          toast.error(err.message || 'No se pudo eliminar el ejercicio');
        } finally {
          setConfirmDialog(null);
        }
      },
    });
  };

  const handleDuplicateDay = async (sourceRoutine, destinationDay) => {
    try {
      await api.duplicateDay({
        userId: sourceRoutine.userId,
        week: sourceRoutine.week,
        fromDay: sourceRoutine.day,
        toDay: destinationDay,
      });
      await fetchMemberRoutines(selectedMember.id);
      toast.success(`Día duplicado a ${destinationDay}`);
    } catch (err) {
      toast.error(err.message || 'No se pudo duplicar el día');
    }
  };

  const dayRoutines = routinesState.filter(
    (r) => selectedMember && r.userId === selectedMember.id && r.week === selectedWeekFilter
  );

  return (
    <div className="admin-layout">
      <AdminSidebar
        adminName={user?.name || ''}
        members={members}
        searchMember={searchMember}
        onSearchChange={setSearchMember}
        selectedMember={selectedMember}
        onSelectMember={(member) => {
          setSelectedMember(member);
          resetForm();
        }}
        onDeleteMember={handleDeleteMember}
        newMemberName={newMemberName}
        onNewMemberNameChange={setNewMemberName}
        newMemberUser={newMemberUser}
        onNewMemberUserChange={setNewMemberUser}
        newMemberPassword={newMemberPassword}
        onNewMemberPasswordChange={setNewMemberPassword}
        onCreateMember={handleCreateMember}
        onLogout={handleLogout}
      />

      <main className="admin-content">
        <h4 className="sidebar-section-title">Catálogo Global de Ejercicios</h4>
        <form onSubmit={handleCreateToCatalog} className="catalog-form">
          <input
            type="text"
            placeholder="Ej: Peso Muerto"
            value={newCatalogExName}
            onChange={(e) => setNewCatalogExName(e.target.value)}
            required
            className="form-input"
          />
          <button type="submit" className="btn-primary">
            + Agregar al Catálogo
          </button>
        </form>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
          {catalog.map((ex) => (
            <span
              key={ex.id}
              className="progress-badge"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px' }}
            >
              {ex.name}
              <button
                type="button"
                onClick={() => handleDeleteCatalogExercise(ex)}
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 'bold' }}
                title={`Eliminar ${ex.name}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <hr className="divider" />

        {selectedMember ? (
          <>
            <h2 className="section-header">Panel de Entrenamiento: {selectedMember.name}</h2>

            <ExerciseAssignmentForm
              catalog={catalog}
              editingEx={editingEx}
              editTargetWeek={editTargetWeek}
              assignMode={assignMode}
              onAssignModeChange={setAssignMode}
              targetWeek={targetWeek}
              onTargetWeekChange={setTargetWeek}
              newDay={newDay}
              onNewDayChange={setNewDay}
              selectedExId={selectedExId}
              onSelectedExIdChange={setSelectedExId}
              newSets={newSets}
              onNewSetsChange={setNewSets}
              newReps={newReps}
              onNewRepsChange={setNewReps}
              newWeight={newWeight}
              onNewWeightChange={setNewWeight}
              autoProgress={autoProgress}
              onAutoProgressChange={setAutoProgress}
              progReps={progReps}
              onProgRepsChange={setProgReps}
              progWeight={progWeight}
              onProgWeightChange={setProgWeight}
              progWeightType={progWeightType}
              onProgWeightTypeChange={setProgWeightType}
              onSubmit={handleSaveExercise}
              onCancelEdit={resetForm}
            />

            <WeekSelector
              selectedWeek={selectedWeekFilter}
              onSelectWeek={setSelectedWeekFilter}
              prefix="Visualizar Semana"
              variant="admin"
            />

            <div className="routine-grid">
              {loadingRoutines ? (
                <p className="empty-state">Cargando rutinas...</p>
              ) : (
                <>
                  {dayRoutines.map((rutina) => (
                    <AdminRoutineCard
                      key={`${rutina.week}-${rutina.day}`}
                      routine={rutina}
                      onEditExercise={loadExerciseToEdit}
                      onDeleteExercise={handleDeleteExercise}
                      onDuplicateDay={handleDuplicateDay}
                    />
                  ))}
                  {dayRoutines.length === 0 && (
                    <p className="empty-state">
                      No hay rutina cargada para la Semana {selectedWeekFilter}.
                    </p>
                  )}
                </>
              )}
            </div>
          </>
        ) : (
          <h2 className="section-header">Seleccioná un socio en el menú lateral.</h2>
        )}
      </main>

      <ConfirmModal
        isOpen={Boolean(confirmDialog)}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        onConfirm={confirmDialog?.onConfirm}
        onCancel={() => setConfirmDialog(null)}
      />
    </div>
  );
};