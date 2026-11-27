const { supabase, mapSupabaseError } = require('../config/supabase');

async function getStats() {
  const [usersResult, departmentsResult, byDeptResult] = await Promise.all([
    supabase.from('users').select('id', { count: 'exact', head: true }),
    supabase.from('departments').select('id', { count: 'exact', head: true }),
    supabase
      .from('departments')
      .select('id, department_name, users(count)')
      .order('department_name', { ascending: true }),
  ]);

  if (usersResult.error) throw mapSupabaseError(usersResult.error);
  if (departmentsResult.error) throw mapSupabaseError(departmentsResult.error);
  if (byDeptResult.error) throw mapSupabaseError(byDeptResult.error);

  const usersByDepartment = (byDeptResult.data || [])
    .map((row) => {
      const countValue = Array.isArray(row.users)
        ? row.users[0]?.count
        : row.users?.count;
      return {
        id: row.id,
        department_name: row.department_name,
        user_count: Number(countValue || 0),
      };
    })
    .sort((a, b) => b.user_count - a.user_count || a.department_name.localeCompare(b.department_name));

  return {
    totalUsers: usersResult.count || 0,
    totalDepartments: departmentsResult.count || 0,
    usersByDepartment,
  };
}

module.exports = { getStats };
