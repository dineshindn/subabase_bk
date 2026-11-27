const { supabase, mapSupabaseError } = require('../config/supabase');
const { createError } = require('../middleware/errorHandler');

function mapUser(row) {
  if (!row) return null;
  const { departments, ...user } = row;
  return {
    ...user,
    department_name: departments?.department_name || null,
  };
}

async function ensureDepartmentExists(departmentId) {
  const { data, error } = await supabase
    .from('departments')
    .select('id')
    .eq('id', departmentId)
    .maybeSingle();

  if (error) throw mapSupabaseError(error);
  if (!data) throw createError('Department not found', 404);
}

async function getUsers({ search = '', department_id, page = 1, limit = 10 }) {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
  const from = (pageNum - 1) * limitNum;
  const to = from + limitNum - 1;

  let query = supabase
    .from('users')
    .select(
      'id, name, email, department_id, created_at, updated_at, departments(department_name)',
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
    .range(from, to);

  if (search) {
    query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
  }

  if (department_id) {
    query = query.eq('department_id', Number(department_id));
  }

  const { data, error, count } = await query;
  if (error) throw mapSupabaseError(error);

  const total = count || 0;
  return {
    data: (data || []).map(mapUser),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
}

async function getUserById(id) {
  const { data, error } = await supabase
    .from('users')
    .select(
      'id, name, email, department_id, created_at, updated_at, departments(department_name)'
    )
    .eq('id', id)
    .maybeSingle();

  if (error) throw mapSupabaseError(error);
  if (!data) throw createError('User not found', 404);
  return mapUser(data);
}

async function createUser({ name, email, department_id }) {
  await ensureDepartmentExists(department_id);

  const { data, error } = await supabase
    .from('users')
    .insert({
      name,
      email,
      department_id: Number(department_id),
    })
    .select('id')
    .single();

  if (error) throw mapSupabaseError(error);
  return getUserById(data.id);
}

async function updateUser(id, { name, email, department_id }) {
  await getUserById(id);
  await ensureDepartmentExists(department_id);

  const { error } = await supabase
    .from('users')
    .update({
      name,
      email,
      department_id: Number(department_id),
    })
    .eq('id', id);

  if (error) throw mapSupabaseError(error);
  return getUserById(id);
}

async function deleteUser(id) {
  await getUserById(id);

  const { error } = await supabase.from('users').delete().eq('id', id);
  if (error) throw mapSupabaseError(error);

  return { id: Number(id) };
}

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
