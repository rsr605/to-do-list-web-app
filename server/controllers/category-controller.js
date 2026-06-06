import pool from '../config/database.js';

export const getCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(
      'SELECT * FROM categories WHERE user_id = ? ORDER BY name',
      [req.user.id]
    );

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching categories' 
    });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, color } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Category name is required' 
      });
    }

    if (name.length > 50) {
      return res.status(400).json({ 
        success: false, 
        message: 'Category name must be less than 50 characters' 
      });
    }

    const [result] = await pool.query(
      'INSERT INTO categories (user_id, name, color) VALUES (?, ?, ?)',
      [req.user.id, name.trim(), color || '#1976D2']
    );

    const [newCategory] = await pool.query(
      'SELECT * FROM categories WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      data: newCategory[0]
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error creating category' 
    });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, color } = req.body;

    // Verify category belongs to user
    const [categories] = await pool.query(
      'SELECT id FROM categories WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (categories.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Category not found' 
      });
    }

    await pool.query(
      'UPDATE categories SET name = ?, color = ? WHERE id = ?',
      [name.trim(), color || '#1976D2', id]
    );

    const [updatedCategory] = await pool.query(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      data: updatedCategory[0]
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error updating category' 
    });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify category belongs to user
    const [categories] = await pool.query(
      'SELECT id FROM categories WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (categories.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Category not found' 
      });
    }

    await pool.query('DELETE FROM categories WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error deleting category' 
    });
  }
};