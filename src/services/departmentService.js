const { supabase, mapSupabaseError } = require('../config/supabase');
const { createError } = require('../middleware/errorHandler');

function withUserCount(row) {
  const countValue = Array.isArray(row.users) ? row.users[0]?.count : row.users?.count;
  const { users, ...department } = row;
  return {
    ...department,
    user_count: Number(countValue || 0), 
  };
}

async function getAllDepartments() {
  const { data, error } = await supabase
    .from('departments')
    .select('id, department_name, description, created_at, updated_at, users(count)')
    .order('department_name', { ascending: true });

  if (error) throw mapSupabaseError(error);
  return (data || []).map(withUserCount);
}

async function getDepartmentById(id) {
  const { data, error } = await supabase
    .from('departments')
    .select('id, department_name, description, created_at, updated_at, users(count)')
    .eq('id', id)
    .maybeSingle();

  if (error) throw mapSupabaseError(error);
  if (!data) throw createError('Department not found', 404);
  return withUserCount(data);
}

async function createDepartment({ department_name, description }) {
  const { data, error } = await supabase
    .from('departments')
    .insert({
      department_name,
      description: description || null,
    })
    .select('id')
    .single();

  if (error) throw mapSupabaseError(error);
  return getDepartmentById(data.id);
}

async function updateDepartment(id, { department_name, description }) {
  await getDepartmentById(id);

  const { error } = await supabase
    .from('departments')
    .update({
      department_name,
      description: description || null,
    })
    .eq('id', id);

  if (error) throw mapSupabaseError(error);
  return getDepartmentById(id);
}

async function deleteDepartment(id) {
  await getDepartmentById(id);

  const { count, error: countError } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
    .eq('department_id', id);

  if (countError) throw mapSupabaseError(countError);

  if (count > 0) {
    throw createError(
      'Cannot delete department while users are assigned to it',
      409
    );
  }

  const { error } = await supabase.from('departments').delete().eq('id', id);
  if (error) throw mapSupabaseError(error);

  return { id: Number(id) };
}

module.exports = {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
