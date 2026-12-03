const express = require('express');
const router = express.Router();

const {
  readData,
  writeData,
  createRecord,
  updateRecord,
  deleteRecord
} = require('../db');

const { requireLogin, requireRole } = require('../middleware');

router.use(requireLogin, requireRole('admin'));

router.get('/overview', async (req, res, next) => {
  try {
    const [users, jobs, internships, applications, companies, messages] =
      await Promise.all(
        ['users', 'jobs', 'internships', 'applications', 'companies', 'messages']
          .map(readData)
      );

    const safeUsers = users.map(({ password, ...user }) => user);

    res.json({
      success: true,

      counts: {
        users: users.length,
        students: users.filter(user => user.role === 'student').length,
        recruiters: users.filter(user => user.role === 'recruiter').length,
        jobs: jobs.length,
        activeJobs: jobs.filter(job => job.active !== false).length,
        internships: internships.length,
        activeInternships: internships.filter(item => item.active !== false).length,
        applications: applications.length,
        companies: companies.length,
        messages: messages.length
      },

      users: safeUsers,
      jobs,
      internships,
      applications,
      companies,
      messages
    });

  } catch (error) {
    next(error);
  }
});

router.patch('/users/:id/active', async (req, res, next) => {
  try {
    const users = await readData('users');

    const user = users.find(item => item.id === req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Admin account cannot be disabled.'
      });
    }

    const updated = await updateRecord('users', user.id, {
      active: !user.active
    });

    const { password, ...safeUser } = updated;

    res.json({
      success: true,
      message: `User ${safeUser.active ? 'enabled' : 'disabled'}.`,
      user: safeUser
    });

  } catch (error) {
    next(error);
  }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    const users = await readData('users');

    const user = users.find(item => item.id === req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Admin account cannot be deleted.'
      });
    }

    await deleteRecord('users', user.id);

    const sessions = await readData('sessions');

    await writeData(
      'sessions',
      sessions.filter(session => session.userId !== user.id)
    );

    res.json({
      success: true,
      message: 'User deleted.'
    });

  } catch (error) {
    next(error);
  }
});

router.post('/companies', async (req, res, next) => {
  try {
    const { name, industry, location, description } = req.body;

    if (!name?.trim() || !industry?.trim() || !location?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Company name, industry and location are required.'
      });
    }

    const company = await createRecord('companies', {
      name: name.trim(),
      industry: industry.trim(),
      location: location.trim(),
      description: description || ''
    });

    res.status(201).json({
      success: true,
      message: 'Company added.',
      company
    });

  } catch (error) {
    next(error);
  }
});

router.put('/companies/:id', async (req, res, next) => {
  try {
    const { name, industry, location, description } = req.body;

    if (!name?.trim() || !industry?.trim() || !location?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Company name, industry and location are required.'
      });
    }

    const updated = await updateRecord('companies', req.params.id, {
      name: name.trim(),
      industry: industry.trim(),
      location: location.trim(),
      description: description || ''
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.'
      });
    }

    res.json({
      success: true,
      message: 'Company updated.',
      company: updated
    });

  } catch (error) {
    next(error);
  }
});

router.delete('/companies/:id', async (req, res, next) => {
  try {
    const ok = await deleteRecord('companies', req.params.id);

    if (!ok) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.'
      });
    }

    res.json({
      success: true,
      message: 'Company deleted.'
    });

  } catch (error) {
    next(error);
  }
});

function getCollection(type) {
  if (type === 'job') return 'jobs';
  if (type === 'internship') return 'internships';
  return null;
}

router.post('/opportunities/:type', async (req, res, next) => {
  try {
    const collection = getCollection(req.params.type);

    if (!collection) {
      return res.status(400).json({
        success: false,
        message: 'Invalid opportunity type.'
      });
    }

    const {
      title,
      company,
      location,
      description,
      skills,
      salary,
      stipend,
      duration
    } = req.body;

    if (!title?.trim() || !company?.trim() || !location?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title, company, location and description are required.'
      });
    }

    const record = await createRecord(collection, {
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      description: description.trim(),
      skills: Array.isArray(skills)
        ? skills
        : String(skills || '').split(',').map(skill => skill.trim()).filter(Boolean),
      salary: salary || '',
      stipend: stipend || '',
      duration: duration || '',
      recruiterId: 'admin-created',
      active: true
    });

    res.status(201).json({
      success: true,
      message: 'Opportunity added.',
      opportunity: record
    });

  } catch (error) {
    next(error);
  }
});

router.put('/opportunities/:type/:id', async (req, res, next) => {
  try {
    const collection = getCollection(req.params.type);

    if (!collection) {
      return res.status(400).json({
        success: false,
        message: 'Invalid opportunity type.'
      });
    }

    const {
      title,
      company,
      location,
      description,
      skills,
      salary,
      stipend,
      duration
    } = req.body;

    if (!title?.trim() || !company?.trim() || !location?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title, company, location and description are required.'
      });
    }

    const changes = {
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      description: description.trim(),
      skills: Array.isArray(skills)
        ? skills
        : String(skills || '').split(',').map(skill => skill.trim()).filter(Boolean),
      salary: salary || '',
      stipend: stipend || '',
      duration: duration || ''
    };

    const updated = await updateRecord(collection, req.params.id, changes);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity not found.'
      });
    }

    res.json({
      success: true,
      message: 'Opportunity updated.',
      opportunity: updated
    });

  } catch (error) {
    next(error);
  }
});

router.patch('/opportunities/:type/:id/active', async (req, res, next) => {
  try {
    const collection = getCollection(req.params.type);

    if (!collection) {
      return res.status(400).json({
        success: false,
        message: 'Invalid opportunity type.'
      });
    }

    const records = await readData(collection);

    const item = records.find(record => record.id === req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity not found.'
      });
    }

    const updated = await updateRecord(collection, item.id, {
      active: item.active === false
    });

    res.json({
      success: true,
      message: 'Opportunity visibility updated.',
      opportunity: updated
    });

  } catch (error) {
    next(error);
  }
});

router.delete('/opportunities/:type/:id', async (req, res, next) => {
  try {
    const collection = getCollection(req.params.type);

    if (!collection) {
      return res.status(400).json({
        success: false,
        message: 'Invalid opportunity type.'
      });
    }

    const ok = await deleteRecord(collection, req.params.id);

    if (!ok) {
      return res.status(404).json({
        success: false,
        message: 'Opportunity not found.'
      });
    }

    res.json({
      success: true,
      message: 'Opportunity deleted.'
    });

  } catch (error) {
    next(error);
  }
});

router.patch('/applications/:id/status', async (req, res, next) => {
  try {
    const allowedStatuses = [
      'Applied',
      'Under Review',
      'Shortlisted',
      'Interview',
      'Selected',
      'Rejected',
      'Withdrawn'
    ];

    if (!allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({
        success: false,
        message: 'Choose a valid application status.'
      });
    }

    const applications = await readData('applications');

    if (!applications.some(application => application.id === req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.'
      });
    }

    const updated = await updateRecord('applications', req.params.id, {
      status: req.body.status
    });

    res.json({
      success: true,
      message: 'Application status updated.',
      application: updated
    });

  } catch (error) {
    next(error);
  }
});

router.delete('/applications/:id', async (req, res, next) => {
  try {
    const ok = await deleteRecord('applications', req.params.id);

    if (!ok) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.'
      });
    }

    res.json({
      success: true,
      message: 'Application record deleted.'
    });

  } catch (error) {
    next(error);
  }
});

router.delete('/messages/:id', async (req, res, next) => {
  try {
    const ok = await deleteRecord('messages', req.params.id);

    if (!ok) {
      return res.status(404).json({
        success: false,
        message: 'Message not found.'
      });
    }

    res.json({
      success: true,
      message: 'Message deleted.'
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;