import pool from '../config/database.js';

export const getTasks = async (req, res) => {
  try {
    const { category, status, priority, search } = req.query;
    
    let query = `
      SELECT t.*, c.name as category_name, c.color as category_color 
      FROM tasks t 
      LEFT JOIN categories c ON t.category_id = c.id 
      WHERE t.user_id = ?
    `;
    const params = [req.user.id];

    if (category) {
      query += ' AND t.category_id = ?';
      params.push(category);
    }

    if (status === 'completed') {
      query += ' AND t.completed = TRUE';
    } else if (status === 'pending') {
      query += ' AND t.completed = FALSE';
    }

    if (priority) {
      query += ' AND t.priority = ?';
      params.push(priority);
    }

    if (search) {
      query += ' AND t.title LIKE ?';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY t.created_at DESC';

    const [tasks] = await pool.query(query, params);

    res.json({
      success: true,
      data: tasks
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching tasks' 
    });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, description, category_id, priority, due_date } = req.body;

    if (!title || title.trim().length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Task title is required' 
      });
    }

    if (title.length > 200) {
      return res.status(400).json({ 
        success: false, 
        message: 'Task title must be less than 200 characters' 
      });
    }

    const [result] = await pool.query(
      `INSERT INTO tasks (user_id, title, description, category_id, priority, due_date) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, title.trim(), description || null, category_id || null, priority || 'medium', due_date || null]
    );

    const [newTask] = await pool.query(
      `SELECT t.*, c.name as category_name, c.color as category_color 
       FROM tasks t 
       LEFT JOIN categories c ON t.category_id = c.id 
       WHERE t.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      data: newTask[0]
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error creating task' 
    });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category_id, priority, due_date } = req.body;

    // Verify task belongs to user
    const [tasks] = await pool.query(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (tasks.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Task not found' 
      });
    }

    await pool.query(
      `UPDATE tasks 
       SET title = ?, description = ?, category_id = ?, priority = ?, due_date = ?
       WHERE id = ?`,
      [title.trim(), description || null, category_id || null, priority || 'medium', due_date || null, id]
    );

    const [updatedTask] = await pool.query(
      `SELECT t.*, c.name as category_name, c.color as category_color 
       FROM tasks t 
       LEFT JOIN categories c ON t.category_id = c.id 
       WHERE t.id = ?`,
      [id]
    );

    res.json({
      success: true,
      data: updatedTask[0]
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error updating task' 
    });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify task belongs to user
    const [tasks] = await pool.query(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (tasks.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Task not found' 
      });
    }

    await pool.query('DELETE FROM tasks WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error deleting task' 
    });
  }
};

export const toggleComplete = async (req, res) => {
  try {
    const { id } = req.params;
    const { completed } = req.body;

    // Verify task belongs to user
    const [tasks] = await pool.query(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (tasks.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Task not found' 
      });
    }

    await pool.query(
      'UPDATE tasks SET completed = ? WHERE id = ?',
      [completed, id]
    );

    const [updatedTask] = await pool.query(
      `SELECT t.*, c.name as category_name, c.color as category_color 
       FROM tasks t 
       LEFT JOIN categories c ON t.category_id = c.id 
       WHERE t.id = ?`,
      [id]
    );

    res.json({
      success: true,
      data: updatedTask[0]
    });
  } catch (error) {
    console.error('Toggle complete error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error updating task' 
    });
  }
};