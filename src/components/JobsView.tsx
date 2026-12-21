import React, { useState } from 'react';
import type { JobProfile } from '../types/index.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { api } from '../services/api.ts';
import { SKILL_CATEGORIES, DEPARTMENT_TEMPLATES } from '../data/skillsCatalog.ts';
import { 
  Briefcase, 
  Plus, 
  MapPin, 
  Calendar, 
  GraduationCap, 
  Users, 
  CheckCircle2, 
  UploadCloud, 
  Trash2, 
  X,
  Sparkles,
  Tag,
  Search,
  Check,
  AlertTriangle,
  Pencil
} from 'lucide-react';

interface JobsViewProps {
  jobs: JobProfile[];
  onRefreshJobs: () => void;
  onSelectJobForUpload: (jobId: string) => void;
}

export const JobsView: React.FC<JobsViewProps> = ({
  jobs,
  onRefreshJobs,
  onSelectJobForUpload
}) => {
  const { activeCompanyId } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<JobProfile | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');

  // Form State
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Software Engineering');
  const [location, setLocation] = useState('Remote / Hybrid');
  const [type, setType] = useState('Full-Time');
  const [requiredExperience, setRequiredExperience] = useState('2+ years');
  const [minExperienceYears, setMinExperienceYears] = useState(2);
  const [education, setEducation] = useState('B.Tech / B.E. / B.S. in Computer Science, IT, or equivalent');
  const [description, setDescription] = useState('');
  
  // Dynamic skill tags
  const [requiredSkills, setRequiredSkills] = useState<string[]>(['Java', 'Python', 'SQL', 'Git', 'REST APIs']);
  const [reqInput, setReqInput] = useState('');
  
  const [preferredSkills, setPreferredSkills] = useState<string[]>(['Docker', 'AWS', 'TypeScript', 'Microservices']);
  const [prefInput, setPrefInput] = useState('');

  // Preset Skill Picker State
  const [skillSearch, setSkillSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const applyDepartmentTemplate = (deptName: string) => {
    const tpl = DEPARTMENT_TEMPLATES.find(t => t.name === deptName);
    setDepartment(deptName);
    if (tpl) {
      setEducation(tpl.defaultEducation);
      setRequiredExperience(tpl.defaultExperience);
      setMinExperienceYears(tpl.minExperienceYears);
      setRequiredSkills([...tpl.sampleRequiredSkills]);
      setPreferredSkills([...tpl.samplePreferredSkills]);
      const matchingCat = SKILL_CATEGORIES.find(c => c.department === deptName);
      if (matchingCat) setSelectedCategory(matchingCat.category);
    }
  };

  const openCreateModal = () => {
    setEditingJobId(null);
    setTitle('');
    setDescription('');
    applyDepartmentTemplate('Software Engineering');
    setModalOpen(true);
  };

  const openEditModal = (job: JobProfile) => {
    setEditingJobId(job.id);
    setTitle(job.title);
    setDepartment(job.department);
    setLocation(job.location);
    setType(job.type);
    setRequiredExperience(job.requiredExperience);
    setMinExperienceYears(job.minExperienceYears);
    setEducation(job.education);
    setDescription(job.description);
    setRequiredSkills([...job.requiredSkills]);
    setPreferredSkills([...job.preferredSkills]);
    setModalOpen(true);
  };

  const addRequiredSkill = (skillToAdd?: string) => {
    const s = (skillToAdd || reqInput).trim();
    if (s && !requiredSkills.includes(s)) {
      setRequiredSkills([...requiredSkills, s]);
      if (!skillToAdd) setReqInput('');
    }
  };

  const removeRequiredSkill = (skill: string) => {
    setRequiredSkills(requiredSkills.filter(s => s !== skill));
  };

  const addPreferredSkill = (skillToAdd?: string) => {
    const s = (skillToAdd || prefInput).trim();
    if (s && !preferredSkills.includes(s)) {
      setPreferredSkills([...preferredSkills, s]);
      if (!skillToAdd) setPrefInput('');
    }
  };

  const removePreferredSkill = (skill: string) => {
    setPreferredSkills(preferredSkills.filter(s => s !== skill));
  };

  // Filter skills from catalog
  const filteredSkills = SKILL_CATEGORIES
    .filter(cat => selectedCategory === 'All' || cat.category === selectedCategory)
    .flatMap(cat => cat.skills.map(skill => ({ skill, category: cat.category })))
    .filter(item => item.skill.toLowerCase().includes(skillSearch.toLowerCase()));

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || requiredSkills.length === 0) return;

    setSaving(true);
    try {
      const payload = {
        companyId: activeCompanyId,
        title,
        department,
        location,
        type,
        requiredExperience,
        minExperienceYears,
        education,
        description: description || `We are seeking a qualified ${title} in our ${department} department with strong skills in ${requiredSkills.join(', ')}.`,
        requiredSkills,
        preferredSkills
      };

      if (editingJobId) {
        await api.updateJob(editingJobId, payload);
      } else {
        await api.createJob(payload);
      }

      setModalOpen(false);
      setEditingJobId(null);
      onRefreshJobs();

      setTitle('');
      setDescription('');
    } catch (err) {
      console.error('Failed to save job:', err);
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteJob = async () => {
    if (!jobToDelete) return;
    setDeleting(true);
    try {
      await api.deleteJob(jobToDelete.id);
      setJobToDelete(null);
      onRefreshJobs();
    } catch (err) {
      console.error('Failed to delete job:', err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold tracking-tight flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
            <Briefcase className="w-6 h-6 text-indigo-400" />
            Job Profiles & Skill Criteria
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure role-specific skill benchmarks, experience requirements, and education criteria for automated shortlisting.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Department Role</span>
        </button>
      </div>

      {/* Department Filter Pills */}
      {jobs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...Array.from(new Set(jobs.map(j => j.department)))].map(dept => (
            <button
              key={dept}
              onClick={() => setDepartmentFilter(dept)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                departmentFilter === dept
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isLight
                  ? 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      )}

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {jobs.filter(j => departmentFilter === 'All' || j.department === departmentFilter).map(job => (
          <div
            key={job.id}
            className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                    {job.department}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">{job.title}</h3>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Active
                  </span>
                  <button
                    onClick={() => openEditModal(job)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition cursor-pointer"
                    title="Edit Department Role & Skills"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setJobToDelete(job)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                    title="Delete Job"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Meta details */}
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 mt-2">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" /> {job.location}
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500" /> {job.requiredExperience}
                </span>
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-500" /> {job.education.slice(0, 26)}...
                </span>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-300 mt-3 line-clamp-2 leading-relaxed">
                {job.description}
              </p>

              {/* Required Skills Badges */}
              <div className="mt-4 space-y-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                    Required Core Skills ({job.requiredSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {job.requiredSkills.map((s, idx) => (
                      <span key={idx} className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Preferred Skills Badges */}
                {job.preferredSkills.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400 mb-1">
                      Preferred Skills ({job.preferredSkills.length})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {job.preferredSkills.map((s, idx) => (
                        <span key={idx} className="text-xs px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer with counts and upload button */}
            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span>Resumes: <strong className="text-white">{job.applicantCount || 0}</strong></span>
                <span>•</span>
                <span>Shortlisted: <strong className="text-emerald-400">{job.shortlistedCount || 0}</strong></span>
              </div>

              <button
                onClick={() => onSelectJobForUpload(job.id)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/30 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Screen Resumes</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {jobs.length === 0 && (
        <div className={`py-16 text-center space-y-4 p-8 rounded-2xl border border-dashed ${
          isLight ? 'bg-white border-slate-300' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
            <Briefcase className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>No Job Profiles Yet</h3>
            <p className={`text-xs max-w-sm mx-auto ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Create your first job profile to start screening candidates. Define required skills and experience criteria.
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shadow-md shadow-indigo-600/20 transition"
          >
            <Plus className="w-4 h-4" />
            Create First Department Role
          </button>
        </div>
      )}

      {/* CREATE JOB MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {editingJobId ? 'Edit Department Job Profile' : 'Create Department Job Profile'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pick a department template or define custom department & required skills
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateJob} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              
              {/* Department Quick Presets */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Department Preset (Auto-fills skills & criteria)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DEPARTMENT_TEMPLATES.map(tpl => (
                    <button
                      key={tpl.name}
                      type="button"
                      onClick={() => applyDepartmentTemplate(tpl.name)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                        department === tpl.name
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {tpl.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. Software Engineer"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
                    placeholder="e.g. Technology Practice"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="e.g. Bengaluru / Hybrid"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Experience (Text)</label>
                  <input
                    type="text"
                    value={requiredExperience}
                    onChange={e => setRequiredExperience(e.target.value)}
                    placeholder="e.g. 2+ years"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Min Exp (Years)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={minExperienceYears}
                    onChange={e => setMinExperienceYears(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Education Benchmark</label>
                <input
                  type="text"
                  value={education}
                  onChange={e => setEducation(e.target.value)}
                  placeholder="e.g. B.Tech / B.E in CS / IT or STEM degree"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              {/* Required Skills Tag Editor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-300">
                    Required Core Skills * ({requiredSkills.length} selected)
                  </label>
                  <span className="text-[10px] text-slate-500">Candidates missing these are penalized</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={reqInput}
                    onChange={e => setReqInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addRequiredSkill(); } }}
                    placeholder="Type custom skill and press Add or pick from list below..."
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => addRequiredSkill()}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {requiredSkills.map(s => (
                    <span key={s} className="px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                      <span>{s}</span>
                      <X className="w-3.5 h-3.5 cursor-pointer hover:text-rose-400" onClick={() => removeRequiredSkill(s)} />
                    </span>
                  ))}
                  {requiredSkills.length === 0 && (
                    <span className="text-xs text-rose-400 italic">Please select or add at least one required skill.</span>
                  )}
                </div>
              </div>

              {/* Preferred Skills Tag Editor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-300">
                    Preferred Skills ({preferredSkills.length} selected)
                  </label>
                  <span className="text-[10px] text-slate-500">Bonus evaluation criteria</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={prefInput}
                    onChange={e => setPrefInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addPreferredSkill(); } }}
                    placeholder="Type bonus skill and press Add..."
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => addPreferredSkill()}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {preferredSkills.map(s => (
                    <span key={s} className="px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                      <span>{s}</span>
                      <X className="w-3.5 h-3.5 cursor-pointer hover:text-rose-400" onClick={() => removePreferredSkill(s)} />
                    </span>
                  ))}
                </div>
              </div>

              {/* Extensive Categorized Skills Catalog Picker */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Quick Skill Bank (100+ Options)</span>
                  </div>
                  
                  {/* Skill Search Box */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={skillSearch}
                      onChange={e => setSkillSearch(e.target.value)}
                      placeholder="Filter skills..."
                      className="bg-slate-900 border border-slate-700/80 rounded-lg pl-7 pr-2 py-1 text-[11px] text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Category Tabs */}
                <div className="flex flex-wrap gap-1 text-[10px]">
                  {['All', ...SKILL_CATEGORIES.map(c => c.category)].map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2 py-0.5 rounded-md font-medium transition cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Skills Chips Grid */}
                <div className="max-h-40 overflow-y-auto flex flex-wrap gap-1.5 p-2 bg-slate-900/60 rounded-lg border border-slate-800/80">
                  {filteredSkills.map(({ skill }) => {
                    const isReq = requiredSkills.includes(skill);
                    const isPref = preferredSkills.includes(skill);

                    return (
                      <div
                        key={skill}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] border transition ${
                          isReq
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                            : isPref
                            ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span className="font-medium">{skill}</span>
                        {!isReq && (
                          <button
                            type="button"
                            onClick={() => addRequiredSkill(skill)}
                            className="ml-1 text-[9px] px-1 py-0.5 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/40"
                            title="Add to Required Skills"
                          >
                            +Req
                          </button>
                        )}
                        {!isPref && !isReq && (
                          <button
                            type="button"
                            onClick={() => addPreferredSkill(skill)}
                            className="text-[9px] px-1 py-0.5 rounded bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/40"
                            title="Add to Preferred Skills"
                          >
                            +Pref
                          </button>
                        )}
                        {isReq && (
                          <button
                            type="button"
                            onClick={() => removeRequiredSkill(skill)}
                            className="text-slate-500 hover:text-rose-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                        {isPref && (
                          <button
                            type="button"
                            onClick={() => removePreferredSkill(skill)}
                            className="text-slate-500 hover:text-rose-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {filteredSkills.length === 0 && (
                    <div className="w-full text-center text-xs text-slate-500 py-3">
                      No skills match "{skillSearch}". You can type it into the input above and press Add!
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Job Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Describe key responsibilities and day-to-day expectations..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30"
                >
                  {saving ? 'Saving...' : 'Save Job Profile'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {jobToDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Delete Job Profile</h3>
                <p className="text-xs text-slate-400">Permanently remove this role from workspace</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to delete <strong className="text-white font-semibold">"{jobToDelete.title}"</strong>? 
              This action cannot be undone.
            </p>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setJobToDelete(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteJob}
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/30 flex items-center gap-1.5 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete Job'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
