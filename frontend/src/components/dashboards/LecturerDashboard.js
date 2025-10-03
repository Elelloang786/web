"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../../contexts/AuthContext"
import API from "../../api"
import "../styles/dashboards.css"

const LecturerDashboard = () => {
  const [reports, setReports] = useState([])
  const [assignments, setAssignments] = useState([])
  const [challenges, setChallenges] = useState([])
  const [timetable, setTimetable] = useState([])
  const [attendance, setAttendance] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [showChallengeForm, setShowChallengeForm] = useState(false)
  const [showAttendanceModal, setShowAttendanceModal] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [attendanceData, setAttendanceData] = useState([])
  const [formData, setFormData] = useState({
    faculty_id: "",
    module_id: "",
    program_id: "",
    week_of_reporting: "",
    date_of_lecture: "",
    student_name: "",
    student_number: "",
    actual_students_present: "",
    total_registered_students: "",
    venue: "",
    scheduled_time: "",
    topic_taught: "",
    learning_outcomes: "",
    recommendations: "",
  })
  const [challengeFormData, setChallengeFormData] = useState({
    module_id: "",
    program_id: "",
    faculty_id: "",
    challenge_type: "",
    description: "",
    impact: "",
    proposed_solution: "",
    status: "pending",
  })
  const [faculties, setFaculties] = useState([])
  const [programs, setPrograms] = useState([])
  const [activeTab, setActiveTab] = useState("overview")
  const { user } = useAuth()

  useEffect(() => {
    fetchAssignments()
    fetchReports()
    fetchFaculties()
    fetchChallenges()
    fetchTimetable()
  }, [])

  const fetchAssignments = async () => {
    try {
      const res = await API.get("/lecture-assignments")
      const myAssignments = res.data.filter((assignment) => assignment.lecturer_id === user.id)
      setAssignments(myAssignments)

      if (myAssignments.length > 0) {
        const firstAssignment = myAssignments[0]
        setFormData((prev) => ({
          ...prev,
          faculty_id: firstAssignment.faculty_id || "",
          module_id: firstAssignment.module_id,
          program_id: firstAssignment.program_id,
        }))

        setChallengeFormData((prev) => ({
          ...prev,
          faculty_id: firstAssignment.faculty_id || "",
          module_id: firstAssignment.module_id,
          program_id: firstAssignment.program_id,
        }))

        if (firstAssignment.faculty_id) {
          fetchProgramsByFaculty(firstAssignment.faculty_id)
        }
      }
    } catch (error) {
      console.error("Error fetching assignments:", error)
    }
  }

  const fetchReports = async () => {
    try {
      const res = await API.get("/reports")
      const myReports = res.data.filter((report) => report.lecturer_id === user.id)
      setReports(myReports)
    } catch (error) {
      console.error("Error fetching reports:", error)
    }
  }

  const fetchChallenges = async () => {
    try {
      const res = await API.get("/challenges")
      const myChallenges = res.data.filter((challenge) => challenge.lecturer_id === user.id)
      setChallenges(myChallenges)
    } catch (error) {
      console.error("Error fetching challenges:", error)
    }
  }

  const fetchTimetable = async () => {
    try {
      const res = await API.get("/timetable/lecturer")
      console.log("Lecturer timetable data:", res.data)
      setTimetable(res.data)
    } catch (error) {
      console.error("Error fetching timetable:", error)
    }
  }

  const fetchAttendance = async (slotId, date = null) => {
    try {
      let url = `/timetable/${slotId}/attendance`
      if (date) {
        url += `?date=${date}`
      }
      const res = await API.get(url)
      setAttendanceData(res.data)
    } catch (error) {
      console.error("Error fetching attendance:", error)
    }
  }

  const fetchFaculties = async () => {
    try {
      const res = await API.get("/faculties")
      setFaculties(res.data)
    } catch (error) {
      console.error("Error fetching faculties:", error)
    }
  }

  const fetchProgramsByFaculty = async (facultyId) => {
    try {
      const res = await API.get(`/programs/${facultyId}`)
      setPrograms(res.data)
    } catch (error) {
      console.error("Error fetching programs:", error)
    }
  }

  const getMyModules = () => {
    const uniqueModules = []
    const seen = new Set()

    assignments.forEach((assignment) => {
      if (!seen.has(assignment.module_id)) {
        seen.add(assignment.module_id)
        uniqueModules.push({
          id: assignment.module_id,
          name: assignment.module_name,
          program_id: assignment.program_id,
          program_name: assignment.program_name,
          program_code: assignment.program_code,
        })
      }
    })

    return uniqueModules
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await API.post("/reports", {
        ...formData,
        lecturer_id: user.id,
      })
      alert("Report submitted successfully!")
      setShowForm(false)
      setFormData({
        faculty_id: "",
        module_id: "",
        program_id: "",
        week_of_reporting: "",
        date_of_lecture: "",
        student_name: "",
        student_number: "",
        actual_students_present: "",
        total_registered_students: "",
        venue: "",
        scheduled_time: "",
        topic_taught: "",
        learning_outcomes: "",
        recommendations: "",
      })
      fetchReports()
    } catch (error) {
      console.error("Error submitting report:", error)
      alert(error.response?.data?.error || "Failed to submit report")
    }
  }

  const handleChallengeSubmit = async (e) => {
    e.preventDefault()
    try {
      await API.post("/challenges", {
        ...challengeFormData,
        lecturer_id: user.id,
        submitted_date: new Date().toISOString().split("T")[0],
      })
      alert("Challenge submitted successfully!")
      setShowChallengeForm(false)
      setChallengeFormData({
        module_id: "",
        program_id: "",
        faculty_id: "",
        challenge_type: "",
        description: "",
        impact: "",
        proposed_solution: "",
        status: "pending",
      })
      fetchChallenges()
    } catch (error) {
      console.error("Error submitting challenge:", error)
      alert(error.response?.data?.error || "Failed to submit challenge")
    }
  }

  const handleModuleChange = (moduleId) => {
    const selectedModule = getMyModules().find((module) => module.id == moduleId)
    if (selectedModule) {
      const assignment = assignments.find((a) => a.module_id == moduleId)
      setFormData((prev) => ({
        ...prev,
        module_id: moduleId,
        program_id: selectedModule.program_id,
        faculty_id: assignment.faculty_id || "",
      }))
    }
  }

  const handleChallengeModuleChange = (moduleId) => {
    const selectedModule = getMyModules().find((module) => module.id == moduleId)
    if (selectedModule) {
      const assignment = assignments.find((a) => a.module_id == moduleId)
      setChallengeFormData((prev) => ({
        ...prev,
        module_id: moduleId,
        program_id: selectedModule.program_id,
        faculty_id: assignment.faculty_id || "",
      }))
    }
  }

  const handleMarkAttendance = async (slotId) => {
    const slot = timetable.find(s => s.id === slotId)
    setSelectedSlot(slot)
    await fetchAttendance(slotId, new Date().toISOString().split('T')[0])
    setShowAttendanceModal(true)
  }

  const handleAttendanceSubmit = async (studentId, status, notes = "") => {
    try {
      await API.post(`/timetable/${selectedSlot.id}/attendance`, {
        student_id: studentId,
        attendance_date: new Date().toISOString().split('T')[0],
        status,
        notes
      })
      alert("Attendance marked successfully!")
      fetchAttendance(selectedSlot.id, new Date().toISOString().split('T')[0])
    } catch (error) {
      console.error("Error marking attendance:", error)
      alert("Failed to mark attendance")
    }
  }

  const getDayName = (dayNumber) => {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    return days[dayNumber - 1] || `Day ${dayNumber}`
  }

  const groupTimetableByDay = () => {
    const grouped = {}
    timetable.forEach(slot => {
      if (!grouped[slot.day_of_week]) {
        grouped[slot.day_of_week] = []
      }
      grouped[slot.day_of_week].push(slot)
    })
    
    Object.keys(grouped).forEach(day => {
      grouped[day].sort((a, b) => a.start_time.localeCompare(b.start_time))
    })
    
    return grouped
  }

  const getAttendanceStats = () => {
    const today = new Date().toISOString().split('T')[0]
    const todayAttendance = attendanceData.filter(a => a.attendance_date === today)
    const presentCount = todayAttendance.filter(a => a.status === 'present').length
    const totalCount = todayAttendance.length
    
    return {
      presentCount,
      totalCount,
      attendanceRate: totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : 0
    }
  }

  const myModules = getMyModules()

  // Stats for dashboard overview
  const dashboardStats = {
    totalModules: myModules.length,
    totalReports: reports.length,
    pendingChallenges: challenges.filter(c => c.status === 'pending').length,
    todayClasses: timetable.filter(slot => {
      const today = new Date().getDay() || 7
      return slot.day_of_week === today
    }).length
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Lecturer Dashboard</h1>
          <p>Welcome, {user?.name}. Manage your assigned modules, timetable, and submit lecture reports</p>
        </div>

        {assignments.length > 0 ? (
          <div className="header-actions">
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              + New Report
            </button>
            <button className="btn-secondary" onClick={() => setShowChallengeForm(true)}>
              + Report Challenge
            </button>
          </div>
        ) : (
          <div className="info-message">
            <p>No modules assigned to you yet. Please contact your program leader.</p>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="dashboard-tabs">
        <button 
          className={`tab-button ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </button>
        <button 
          className={`tab-button ${activeTab === "timetable" ? "active" : ""}`}
          onClick={() => setActiveTab("timetable")}
        >
          Timetable
        </button>
        <button 
          className={`tab-button ${activeTab === "reports" ? "active" : ""}`}
          onClick={() => setActiveTab("reports")}
        >
          Reports
        </button>
        <button 
          className={`tab-button ${activeTab === "challenges" ? "active" : ""}`}
          onClick={() => setActiveTab("challenges")}
        >
          Challenges
        </button>
        <button 
          className={`tab-button ${activeTab === "modules" ? "active" : ""}`}
          onClick={() => setActiveTab("modules")}
        >
          My Modules
        </button>
      </div>

      <div className="dashboard-content">
        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="overview-tab">
            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📚</div>
                <div className="stat-content">
                  <h3>{dashboardStats.totalModules}</h3>
                  <p>Assigned Modules</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-content">
                  <h3>{dashboardStats.totalReports}</h3>
                  <p>Reports Submitted</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⚠️</div>
                <div className="stat-content">
                  <h3>{dashboardStats.pendingChallenges}</h3>
                  <p>Pending Challenges</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🕒</div>
                <div className="stat-content">
                  <h3>{dashboardStats.todayClasses}</h3>
                  <p>Today's Classes</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions-section">
              <h2>Quick Actions</h2>
              <div className="quick-actions-grid">
                <button className="quick-action-card" onClick={() => setShowForm(true)}>
                  <div className="action-icon">📝</div>
                  <h3>Submit Report</h3>
                  <p>Create a new lecture report</p>
                </button>
                <button className="quick-action-card" onClick={() => setShowChallengeForm(true)}>
                  <div className="action-icon">🚨</div>
                  <h3>Report Challenge</h3>
                  <p>Document teaching challenges</p>
                </button>
                <button className="quick-action-card" onClick={() => setActiveTab("timetable")}>
                  <div className="action-icon">📅</div>
                  <h3>View Timetable</h3>
                  <p>Check your schedule</p>
                </button>
                <button className="quick-action-card" onClick={() => setActiveTab("modules")}>
                  <div className="action-icon">📖</div>
                  <h3>My Modules</h3>
                  <p>View assigned modules</p>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="recent-activity-section">
              <div className="section-header">
                <h2>Recent Activity</h2>
              </div>
              <div className="activity-grid">
                {/* Recent Reports */}
                <div className="activity-column">
                  <h3>Recent Reports</h3>
                  {reports.slice(0, 3).map((report) => (
                    <div key={report.id} className="activity-item">
                      <div className="activity-icon">📊</div>
                      <div className="activity-content">
                        <p><strong>{report.module_name}</strong></p>
                        <p>{new Date(report.date_of_lecture).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                  {reports.length === 0 && (
                    <p className="no-activity">No reports submitted yet</p>
                  )}
                </div>

                {/* Recent Challenges */}
                <div className="activity-column">
                  <h3>Recent Challenges</h3>
                  {challenges.slice(0, 3).map((challenge) => (
                    <div key={challenge.id} className="activity-item">
                      <div className="activity-icon">⚠️</div>
                      <div className="activity-content">
                        <p><strong>{challenge.challenge_type}</strong></p>
                        <p>{challenge.module_name}</p>
                      </div>
                    </div>
                  ))}
                  {challenges.length === 0 && (
                    <p className="no-activity">No challenges reported</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Timetable Tab */}
        {activeTab === "timetable" && (
          <div className="timetable-section">
            <div className="section-header">
              <h2>My Weekly Timetable</h2>
              <p className="section-subtitle">View your teaching schedule and manage attendance</p>
            </div>

            {timetable.length === 0 ? (
              <div className="empty-state">
                <p>No timetable slots found. Your schedule will appear here once it's set up by your program leader.</p>
              </div>
            ) : (
              <div className="timetable-container">
                {Object.entries(groupTimetableByDay()).map(([day, slots]) => (
                  <div key={day} className="timetable-day">
                    <h3 className="day-header">{getDayName(parseInt(day))}</h3>
                    <div className="time-slots">
                      {slots.map((slot) => (
                        <div key={slot.id} className="time-slot">
                          <div className="slot-time">
                            {slot.start_time} - {slot.end_time}
                          </div>
                          <div className="slot-details">
                            <h4>{slot.module_name}</h4>
                            <p className="slot-type">{slot.slot_type}</p>
                            <p className="slot-venue">📍 {slot.venue}</p>
                            <p className="slot-program">{slot.program_name}</p>
                            <p className="slot-students">👥 {slot.total_students || 0} students</p>
                          </div>
                          <div className="slot-actions">
                            <button 
                              className="btn-primary btn-small"
                              onClick={() => handleMarkAttendance(slot.id)}
                            >
                              Mark Attendance
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && (
          <div className="reports-section">
            <div className="section-header">
              <h2>My Lecture Reports</h2>
              {assignments.length > 0 && (
                <button className="btn-primary" onClick={() => setShowForm(true)}>
                  + New Report
                </button>
              )}
            </div>
            
            {reports.length === 0 ? (
              <div className="empty-state">
                <p>No reports submitted yet. Click "New Report" to get started.</p>
              </div>
            ) : (
              <div className="reports-grid">
                {reports.map((report) => (
                  <div key={report.id} className="report-card">
                    <div className="report-header">
                      <h3>
                        {report.module_name} - {report.program_name}
                      </h3>
                      <span className={`status-badge status-${report.status}`}>{report.status}</span>
                    </div>
                    <div className="report-details">
                      <p>
                        <strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}
                      </p>
                      <p>
                        <strong>Week:</strong> {report.week_of_reporting}
                      </p>
                      {report.student_name && (
                        <p>
                          <strong>Student Name:</strong> {report.student_name}
                        </p>
                      )}
                      {report.student_number && (
                        <p>
                          <strong>Student Number:</strong> {report.student_number}
                        </p>
                      )}
                      <p>
                        <strong>Attendance:</strong> {report.actual_students_present}/{report.total_registered_students}
                      </p>
                      <p>
                        <strong>Venue:</strong> {report.venue}
                      </p>
                      <p>
                        <strong>Time:</strong> {report.scheduled_time}
                      </p>
                      <p>
                        <strong>Topic:</strong> {report.topic_taught}
                      </p>
                      {report.principal_feedback && (
                        <div className="feedback-section">
                          <h4>Principal Feedback:</h4>
                          <p>{report.principal_feedback}</p>
                        </div>
                      )}
                    </div>
                    <div className="report-content">
                      <p>
                        <strong>Learning Outcomes:</strong> {report.learning_outcomes}
                      </p>
                      <p>
                        <strong>Recommendations:</strong> {report.recommendations}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Challenges Tab */}
        {activeTab === "challenges" && (
          <div className="challenges-section">
            <div className="section-header">
              <h2>Teaching Challenges</h2>
              {assignments.length > 0 && (
                <button className="btn-primary" onClick={() => setShowChallengeForm(true)}>
                  + Report New Challenge
                </button>
              )}
            </div>
            {challenges.length === 0 ? (
              <div className="empty-state">
                <p>No challenges reported yet. Click "Report Challenge" to document any teaching challenges.</p>
              </div>
            ) : (
              <div className="challenges-grid">
                {challenges.map((challenge) => (
                  <div key={challenge.id} className="challenge-card">
                    <div className="challenge-header">
                      <h3>
                        {challenge.module_name} - {challenge.challenge_type}
                      </h3>
                      <div className="challenge-meta">
                        <span className={`status-badge status-${challenge.status}`}>{challenge.status}</span>
                        <span className="date-badge">{new Date(challenge.submitted_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="challenge-details">
                      <p>
                        <strong>Program:</strong> {challenge.program_name}
                      </p>
                      <p>
                        <strong>Type:</strong>
                        <span className={`type-badge type-${challenge.challenge_type}`}>{challenge.challenge_type}</span>
                      </p>
                    </div>
                    <div className="challenge-content">
                      <div className="content-section">
                        <h4>Description:</h4>
                        <p>{challenge.description}</p>
                      </div>
                      <div className="content-section">
                        <h4>Impact:</h4>
                        <p>{challenge.impact}</p>
                      </div>
                      {challenge.proposed_solution && (
                        <div className="content-section">
                          <h4>Proposed Solution:</h4>
                          <p>{challenge.proposed_solution}</p>
                        </div>
                      )}
                      {challenge.admin_feedback && (
                        <div className="feedback-section">
                          <h4>Admin Feedback:</h4>
                          <p>{challenge.admin_feedback}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Modules Tab */}
        {activeTab === "modules" && (
          <div className="modules-section">
            <div className="section-header">
              <h2>My Assigned Modules</h2>
            </div>
            {assignments.length === 0 ? (
              <div className="empty-state">
                <p>You don't have any modules assigned yet. Please contact your program leader.</p>
              </div>
            ) : (
              <div className="modules-grid">
                {assignments.map((assignment) => (
                  <div key={assignment.id} className="module-card">
                    <div className="module-header">
                      <h3>{assignment.module_name}</h3>
                      <span className="program-badge">{assignment.program_code}</span>
                    </div>
                    <div className="module-details">
                      <p>
                        <strong>Program:</strong> {assignment.program_name}
                      </p>
                      <p>
                        <strong>Assigned By:</strong> {assignment.assigned_by_name}
                      </p>
                      <p>
                        <strong>Date Assigned:</strong> {new Date(assignment.assigned_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="module-stats">
                      <div className="stat">
                        <span className="stat-number">
                          {reports.filter(r => r.module_id === assignment.module_id).length}
                        </span>
                        <span className="stat-label">Reports</span>
                      </div>
                      <div className="stat">
                        <span className="stat-number">
                          {challenges.filter(c => c.module_id === assignment.module_id).length}
                        </span>
                        <span className="stat-label">Challenges</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* All Modal Components (unchanged) */}
        {showForm && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2>Submit Lecture Report</h2>
              <form onSubmit={handleSubmit}>
                {/* Form content remains the same */}
              </form>
            </div>
          </div>
        )}

        {showChallengeForm && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2>Report Teaching Challenge</h2>
              <form onSubmit={handleChallengeSubmit}>
                {/* Form content remains the same */}
              </form>
            </div>
          </div>
        )}

        {showAttendanceModal && selectedSlot && (
          <div className="modal-overlay">
            <div className="modal-content large-modal">
              {/* Attendance modal content remains the same */}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LecturerDashboard