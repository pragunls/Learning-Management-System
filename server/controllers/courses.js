const { supabase } = require('../db');

const getCourses = async (req, res) => {
  try {
    const { data, error } = await supabase.from('courses').select('*');
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase.from('courses').select('*').eq('course_id', id).single();
    if (error) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

const createCourse = async (req, res) => {
  try {
    const { body } = req;
    const { data, error } = await supabase.from('courses').insert([body]).select();
    if (error) {
      return res.status(400).json({ error: error.message });
    }
    res.status(201).json(data[0]);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { body } = req;
    const { data, error } = await supabase.from('courses').update(body).eq('course_id', id).select();
    if (error) {
      return res.status(400).json({ error: error.message });
    }
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('courses').delete().eq('course_id', id);
    if (error) {
      return res.status(400).json({ error: error.message });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
