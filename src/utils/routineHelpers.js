const DAYS_ORDER = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

export function groupRoutinesByWeekAndDay(flatRoutines = []) {
  const groupedMap = new Map();

  flatRoutines.forEach((item) => {
    const key = `${item.userId}-${item.week}-${item.day}`;

    if (!groupedMap.has(key)) {
      groupedMap.set(key, {
        userId: item.userId,
        week: item.week,
        day: item.day,
        exercises: [],
      });
    }

    groupedMap.get(key).exercises.push({
      id: item.id,
      catalogId: item.exerciseId,
      name: item.exercise?.name || 'Ejercicio',
      sets: item.sets,
      reps: item.reps,
      weight: item.weight,
      completed: item.completed,
      actualWeight: item.actualWeight,
    });
  });

  return Array.from(groupedMap.values()).sort((a, b) => {
    if (a.week !== b.week) return a.week - b.week;
    return DAYS_ORDER.indexOf(a.day) - DAYS_ORDER.indexOf(b.day);
  });
}

export function calculateDayVolume(exercises = []) {
  return exercises.reduce((total, ex) => {
    const weight = ex.actualWeight ?? ex.weight ?? 0;
    return total + (Number(ex.sets) || 0) * (Number(ex.reps) || 0) * (Number(weight) || 0);
  }, 0);
}