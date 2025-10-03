"use client"

// Updated StudentDashboard.js with timetable generated from modules
import { useState, useEffect } from "react"
import API from "../../api"
import "../styles/dashboards.css"

const StudentDashboard = () => {
  const [reports, setReports] = useState([])
  const [modules, setModules] = useState([])
  const [challenges, setChallenges] = useState([])
  const [timetable, setTimetable] = useState([])
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")
  const [error, setError] = useState("")
  const [studentInfo, setStudentInfo] = useState({})
  const [hasProgram, setHasProgram] = useState(true)
  const [signingReport, setSigningReport] = useState(null)
  const [attendanceSignature, setAttendanceSignature] = useState({
    student_name: "",
    student_number: "",
  })
  const [newChallenge, setNewChallenge] = useState({
    module_id: "",
    title: "",
    description: "",
    priority: "medium",
  })
  const [moduleRatings, setModuleRatings] = useState({})

  // Search states
  const [searchTerm, setSearchTerm] = useState("")
  const [searchFilters, setSearchFilters] = useState({
    module: "",
    status: "",
  })

  // Time slots for timetable generation
  const timeSlots = [
    { start: "08:00", end: "10:00", type: "Lecture" },
    { start: "10:00", end: "12:00", type: "Lecture" },
    { start: "12:00", end: "13:00", type: "Break" },
    { start: "13:00", end: "15:00", type: "Lecture" },
    { start: "15:00", end: "17:00", type: "Lecture" },
    { start: "17:00", end: "19:00", type: "Evening Session" }
  ]

  // Venues for timetable generation
  const venues = [
    "Main Hall A",
    "Science Building Room 101",
    "Library Conference Room",
    "Technology Center Lab 3",
    "Arts Building Room 205",
    "Online Session"
  ]

  useEffect(() => {
    fetchStudentData()
    fetchDebugInfo() // Temporary for debugging
  }, [])

  // Generate timetable when modules change
  useEffect(() => {
    if (modules.length > 0) {
      generateTimetableFromModules()
    }
  }, [modules])

  const fetchDebugInfo = async () => {
    try {
      const res = await API.get("/debug/student-info")
      console.log("🔍 Debug info:", res.data)
      setStudentInfo(res.data)
    } catch (error) {
      console.error("Debug info error:", error)
    }
  }

  const fetchStudentData = async () => {
    try {
      setLoading(true)
      setError("")
      await Promise.all([
        fetchReports(), 
        fetchStudentModules(), 
        fetchChallenges(), 
        fetchAttendance(),
        fetchModuleRatings()
      ])
    } catch (error) {
      console.error("Error fetching student data:", error)
      setError("Failed to load dashboard data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const fetchReports = async () => {
    try {
      const res = await API.get("/reports")
      setReports(res.data)
    } catch (error) {
      console.error("Error fetching reports:", error)
    }
  }

  const fetchStudentModules = async () => {
    try {
      console.log("Fetching student modules...")
      const res = await API.get("/student/modules")
      console.log("Student modules response:", res.data)

      if (res.data.modules) {
        setModules(res.data.modules)
        setHasProgram(res.data.hasProgram)

        if (!res.data.hasProgram) {
          setError(res.data.message)
        }
      } else {
        // Handle old response format
        setModules(res.data)
        setHasProgram(res.data.length > 0)
      }
    } catch (error) {
      console.error("Error fetching student modules:", error)
      if (error.response?.status === 400) {
        setError("You are not enrolled in any program. Please contact your program leader.")
        setHasProgram(false)
      } else {
        setError("Failed to load modules. Please try again later.")
      }
    }
  }

  const fetchChallenges = async () => {
    try {
      const res = await API.get("/student/challenges")
      setChallenges(res.data)
    } catch (error) {
      console.error("Error fetching challenges:", error)
    }
  }

  const generateTimetableFromModules = () => {
    try {
      const generatedTimetable = []
      
      modules.forEach(module => {
        // Generate 2-4 sessions per module per week
        const sessionsPerWeek = Math.floor(Math.random() * 3) + 2
        
        for (let i = 0; i < sessionsPerWeek; i++) {
          const dayOfWeek = Math.floor(Math.random() * 5) + 1 // 1-5 (Monday-Friday)
          const timeSlot = timeSlots[Math.floor(Math.random() * (timeSlots.length - 1))] // Exclude break
          const venue = venues[Math.floor(Math.random() * venues.length)]
          
          generatedTimetable.push({
            id: `${module.id}-${dayOfWeek}-${i}`,
            module_id: module.id,
            module_name: module.module_name,
            day_of_week: dayOfWeek,
            start_time: timeSlot.start,
            end_time: timeSlot.end,
            slot_type: timeSlot.type,
            venue: venue,
            lecturer_name: `Dr. ${module.module_name.split(' ')[0]}`, // Generate lecturer name from module
            program_code: module.program_code,
            program_name: module.program_name
          })
        }
      })
      
      console.log("Generated timetable from modules:", generatedTimetable)
      setTimetable(generatedTimetable)
    } catch (error) {
      console.error("Error generating timetable from modules:", error)
      setTimetable([])
    }
  }

  const fetchAttendance = async () => {
    try {
      const res = await API.get("/student/attendance")
      setAttendance(res.data)
    } catch (error) {
      console.error("Error fetching attendance:", error)
    }
  }

  const fetchModuleRatings = async () => {
    try {
      const res = await API.get("/student/module-ratings")
      if (res.data && Array.isArray(res.data)) {
        const ratingsMap = {}
        res.data.forEach(rating => {
          ratingsMap[rating.module_id] = rating.rating
        })
        setModuleRatings(ratingsMap)
      }
    } catch (error) {
      console.error("Error fetching module ratings:", error)
    }
  }

  const submitModuleRating = async (moduleId, rating, comments = "") => {
    try {
      await API.post("/module-ratings", {
        module_id: moduleId,
        rating,
        comments,
      })
      
      // Update local state immediately for better UX
      setModuleRatings(prev => ({
        ...prev,
        [moduleId]: rating
      }))
      
      alert("Module rating submitted successfully!")
    } catch (error) {
      console.error("Error submitting module rating:", error)
      alert("Failed to submit module rating")
    }
  }

  const submitChallenge = async (e) => {
    e.preventDefault()
    try {
      await API.post("/student/challenges", newChallenge)
      alert("Challenge submitted successfully!")
      setNewChallenge({
        module_id: "",
        title: "",
        description: "",
        priority: "medium",
      })
      fetchChallenges()
    } catch (error) {
      console.error("Error submitting challenge:", error)
      alert("Failed to submit challenge")
    }
  }

  const updateChallengeStatus = async (challengeId, status) => {
    try {
      await API.put(`/student/challenges/${challengeId}`, { status })
      fetchChallenges()
    } catch (error) {
      console.error("Error updating challenge:", error)
      alert("Failed to update challenge status")
    }
  }

  const signAttendance = async (reportId) => {
    try {
      if (!attendanceSignature.student_name || !attendanceSignature.student_number) {
        alert("Please enter both your name and student number")
        return
      }

      await API.put(`/reports/${reportId}/sign-attendance`, {
        student_name: attendanceSignature.student_name,
        student_number: attendanceSignature.student_number,
      })

      alert("Attendance signed successfully!")
      setSigningReport(null)
      setAttendanceSignature({ student_name: "", student_number: "" })
      fetchReports()
    } catch (error) {
      console.error("Error signing attendance:", error)
      alert("Failed to sign attendance")
    }
  }

  // Search and Filter Functions
  const filteredReports = reports.filter(report => {
    const matchesSearch = searchTerm === "" || 
      report.module_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.lecturer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.topic_taught?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.venue?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesModule = searchFilters.module === "" || 
      report.module_name === searchFilters.module

    const matchesStatus = searchFilters.status === "" || 
      report.status === searchFilters.status

    return matchesSearch && matchesModule && matchesStatus
  })

  const filteredChallenges = challenges.filter(challenge => {
    return searchTerm === "" || 
      challenge.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      challenge.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      challenge.module_name?.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const filteredModules = modules.filter(module => {
    return searchTerm === "" || 
      module.module_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      module.program_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      module.faculty_name?.toLowerCase().includes(searchTerm.toLowerCase())
  })

  // Export Functions
  const exportToCSV = (data, filename) => {
    if (data.length === 0) {
      alert("No data to export")
      return
    }

    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(","),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header] || ''
          return `"${String(value).replace(/"/g, '""')}"`
        }).join(",")
      )
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const exportReports = () => {
    const exportData = filteredReports.map(report => ({
      "Module Name": report.module_name,
      "Lecturer": report.lecturer_name,
      "Date": new Date(report.date_of_lecture).toLocaleDateString(),
      "Topic": report.topic_taught,
      "Venue": report.venue,
      "Attendance": `${report.actual_students_present}/${report.total_registered_students}`,
      "Week": report.week_of_reporting,
      "Status": report.status,
      "Learning Outcomes": report.learning_outcomes,
      "Recommendations": report.recommendations
    }))
    exportToCSV(exportData, "lecture_reports")
  }

  const exportChallenges = () => {
    const exportData = filteredChallenges.map(challenge => ({
      "Title": challenge.title,
      "Module": challenge.module_name,
      "Description": challenge.description,
      "Priority": challenge.priority,
      "Status": challenge.status,
      "Submitted Date": new Date(challenge.created_at).toLocaleDateString(),
      "Feedback": challenge.feedback || "No feedback yet"
    }))
    exportToCSV(exportData, "learning_challenges")
  }

  const exportAttendance = () => {
    const exportData = attendance.map(record => ({
      "Module": record.module_name,
      "Date": new Date(record.attendance_date).toLocaleDateString(),
      "Time": `${record.start_time} - ${record.end_time}`,
      "Venue": record.venue,
      "Status": record.status,
      "Lecturer": record.lecturer_name
    }))
    exportToCSV(exportData, "attendance_records")
  }

  // Helper function to get day name
  const getDayName = (dayNumber) => {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    return days[dayNumber - 1] || `Day ${dayNumber}`
  }

  // Group timetable by day
  const groupTimetableByDay = () => {
    const grouped = {}
    timetable.forEach(slot => {
      if (!grouped[slot.day_of_week]) {
        grouped[slot.day_of_week] = []
      }
      grouped[slot.day_of_week].push(slot)
    })
    
    // Sort days and sort slots by time within each day
    Object.keys(grouped).forEach(day => {
      grouped[day].sort((a, b) => a.start_time.localeCompare(b.start_time))
    })
    
    return grouped
  }

  // Calculate attendance statistics
  const getAttendanceStats = () => {
    const totalClasses = attendance.length
    const presentClasses = attendance.filter(a => a.status === 'present').length
    const attendanceRate = totalClasses > 0 ? (presentClasses / totalClasses * 100).toFixed(1) : 0
    
    return {
      totalClasses,
      presentClasses,
      attendanceRate,
      absentClasses: attendance.filter(a => a.status === 'absent').length,
      lateClasses: attendance.filter(a => a.status === 'late').length
    }
  }

  // Calculate dashboard stats for overview
  const getDashboardStats = () => {
    const attendanceStats = getAttendanceStats()
    return [
      {
        icon: "📚",
        value: modules.length,
        label: "Enrolled Modules"
      },
      {
        icon: "📊",
        value: reports.length,
        label: "Lecture Reports"
      },
      {
        icon: "🎯",
        value: challenges.length,
        label: "Learning Challenges"
      },
      {
        icon: "✅",
        value: `${attendanceStats.attendanceRate}%`,
        label: "Attendance Rate"
      }
    ]
  }

  const clearSearch = () => {
    setSearchTerm("")
    setSearchFilters({
      module: "",
      status: "",
    })
  }

  // Render star rating component
  const renderStarRating = (moduleId) => {
    const currentRating = moduleRatings[moduleId] || 0
    
    return (
      <div className="rating-section">
        <h4>Rate this Module:</h4>
        <div className="rating-stars">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              className={`star-btn ${star <= currentRating ? 'active' : ''}`}
              onClick={() => submitModuleRating(moduleId, star)}
              title={`Rate ${star} star${star > 1 ? "s" : ""}`}
            >
              ⭐
            </button>
          ))}
        </div>
        <small>
          {currentRating > 0 
            ? `You rated this ${currentRating} star${currentRating > 1 ? 's' : ''}`
            : 'Click a star to rate this module'
          }
        </small>
      </div>
    )
  }

  if (loading) return <div className="dashboard-loading">Loading your dashboard...</div>

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Student Dashboard</h1>
          <p>View your modules, timetable, monitor lecture reports, submit challenges and provide ratings</p>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={fetchStudentData}>
            Refresh Data
          </button>
        </div>
      </div>

      {/* Debug info - remove this section after testing */}
      {process.env.NODE_ENV === "development" && studentInfo.user && (
        <div className="info-message">
          <strong>Debug Info:</strong> User ID: {studentInfo.user.id}, Role: {studentInfo.user.role}, Program ID:{" "}
          {studentInfo.database_user?.program_id || "None"}, Program:{" "}
          {studentInfo.database_user?.program_name || "Not assigned"}
        </div>
      )}

      {error && (
        <div className="info-message">
          <span>⚠️</span>
          <div>
            <strong>Notice:</strong> {error}
            <button onClick={fetchStudentData} className="btn-primary" style={{marginLeft: '10px'}}>
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Dashboard Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`tab-button ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          📊 Overview
        </button>
        <button
          className={`tab-button ${activeTab === "modules" ? "active" : ""}`}
          onClick={() => setActiveTab("modules")}
        >
          📚 My Modules
        </button>
        <button
          className={`tab-button ${activeTab === "timetable" ? "active" : ""}`}
          onClick={() => setActiveTab("timetable")}
        >
          🕒 My Timetable
        </button>
        <button
          className={`tab-button ${activeTab === "reports" ? "active" : ""}`}
          onClick={() => setActiveTab("reports")}
        >
          📋 Lecture Reports
        </button>
        <button
          className={`tab-button ${activeTab === "challenges" ? "active" : ""}`}
          onClick={() => setActiveTab("challenges")}
        >
          🎯 My Challenges
        </button>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder={`Search ${activeTab}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button className="btn-primary">🔍 Search</button>
          {(searchTerm || searchFilters.module || searchFilters.status) && (
            <button className="btn-outline" onClick={clearSearch}>
              Clear
            </button>
          )}
        </div>

        {/* Additional Filters for Reports */}
        {activeTab === "reports" && (
          <div className="filter-section">
            <select
              value={searchFilters.module}
              onChange={(e) => setSearchFilters({...searchFilters, module: e.target.value})}
              className="form-group select"
            >
              <option value="">All Modules</option>
              {modules.map(module => (
                <option key={module.id} value={module.module_name}>
                  {module.module_name}
                </option>
              ))}
            </select>

            <select
              value={searchFilters.status}
              onChange={(e) => setSearchFilters({...searchFilters, status: e.target.value})}
              className="form-group select"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
            </select>
          </div>
        )}

        {/* Export Buttons */}
        <div className="export-section">
          {activeTab === "reports" && (
            <button className="btn-secondary" onClick={exportReports}>
              📥 Export Reports
            </button>
          )}
          {activeTab === "challenges" && (
            <button className="btn-secondary" onClick={exportChallenges}>
              📥 Export Challenges
            </button>
          )}
          {activeTab === "timetable" && attendance.length > 0 && (
            <button className="btn-secondary" onClick={exportAttendance}>
              📥 Export Attendance
            </button>
          )}
        </div>
      </div>

      <div className="dashboard-content">
        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="tab-content overview-tab">
            <div className="section-header">
              <h2>Dashboard Overview</h2>
              <p className="section-subtitle">Welcome to your student dashboard</p>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
              {getDashboardStats().map((stat, index) => (
                <div key={index} className="stat-card">
                  <div className="stat-icon">{stat.icon}</div>
                  <div className="stat-content">
                    <h3>{stat.value}</h3>
                    <p>{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="quick-actions-section">
              <h3>Quick Actions</h3>
              <div className="quick-actions-grid">
                <button 
                  className="quick-action-card" 
                  onClick={() => setActiveTab("modules")}
                >
                  <div className="action-icon">📚</div>
                  <h3>View Modules</h3>
                  <p>Check your enrolled modules and ratings</p>
                </button>
                <button 
                  className="quick-action-card" 
                  onClick={() => setActiveTab("timetable")}
                >
                  <div className="action-icon">🕒</div>
                  <h3>View Timetable</h3>
                  <p>See your class schedule and attendance</p>
                </button>
                <button 
                  className="quick-action-card" 
                  onClick={() => setActiveTab("challenges")}
                >
                  <div className="action-icon">🎯</div>
                  <h3>Report Challenge</h3>
                  <p>Submit a new learning challenge</p>
                </button>
                <button 
                  className="quick-action-card" 
                  onClick={() => setActiveTab("reports")}
                >
                  <div className="action-icon">📋</div>
                  <h3>Lecture Reports</h3>
                  <p>View and sign attendance for lectures</p>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="recent-activity-section">
              <h3>Recent Activity</h3>
              <div className="activity-grid">
                <div className="activity-column">
                  <h3>Recent Reports</h3>
                  {reports.slice(0, 5).map(report => (
                    <div key={report.id} className="activity-item">
                      <div className="activity-icon">📋</div>
                      <div className="activity-content">
                        <p><strong>{report.module_name}</strong></p>
                        <p>{new Date(report.date_of_lecture).toLocaleDateString()} • {report.lecturer_name}</p>
                      </div>
                    </div>
                  ))}
                  {reports.length === 0 && (
                    <div className="no-activity">No recent reports</div>
                  )}
                </div>
                <div className="activity-column">
                  <h3>Recent Challenges</h3>
                  {challenges.slice(0, 5).map(challenge => (
                    <div key={challenge.id} className="activity-item">
                      <div className="activity-icon">🎯</div>
                      <div className="activity-content">
                        <p><strong>{challenge.title}</strong></p>
                        <p>{challenge.module_name} • {challenge.status}</p>
                      </div>
                    </div>
                  ))}
                  {challenges.length === 0 && (
                    <div className="no-activity">No recent challenges</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* My Modules Tab */}
        {activeTab === "modules" && (
          <div className="tab-content">
            <div className="section-header">
              <h2>My Enrolled Modules</h2>
              <p className="section-subtitle">
                {hasProgram
                  ? "These are the modules under your program"
                  : "You need to be enrolled in a program to see modules"}
              </p>
            </div>

            {!hasProgram ? (
              <div className="empty-state">
                <h3>📝 Program Enrollment Required</h3>
                <p>You are not currently enrolled in any academic program.</p>
                <p>Please contact your program leader or administrator to:</p>
                <ul>
                  <li>Assign you to a program</li>
                  <li>Enroll you in the appropriate modules</li>
                </ul>
              </div>
            ) : filteredModules.length === 0 ? (
              <div className="empty-state">
                <p>
                  {searchTerm 
                    ? `No modules found matching "${searchTerm}". Try a different search term.`
                    : "No modules found for your program. Please contact your program leader."
                  }
                </p>
                {searchTerm && (
                  <button className="btn-outline" onClick={clearSearch}>
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <div className="modules-grid">
                {filteredModules.map((module) => (
                  <div key={module.id} className="module-card">
                    <div className="module-header">
                      <h3>{module.module_name}</h3>
                      <span className="program-badge">{module.program_code}</span>
                    </div>

                    <div className="module-details">
                      <p>
                        <strong>Program:</strong> {module.program_name}
                      </p>
                      <p>
                        <strong>Faculty:</strong> {module.faculty_name}
                      </p>
                      <p>
                        <strong>Total Students:</strong> {module.total_registered_students}
                      </p>
                      {module.created_at && (
                        <p>
                          <strong>Created:</strong> {new Date(module.created_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    {/* Rating Section */}
                    {renderStarRating(module.id)}

                    <div className="module-stats">
                      <div className="stat">
                        <span className="stat-number">
                          {reports.filter(r => r.module_id === module.id).length}
                        </span>
                        <span className="stat-label">Reports</span>
                      </div>
                      <div className="stat">
                        <span className="stat-number">
                          {challenges.filter(c => c.module_id === module.id).length}
                        </span>
                        <span className="stat-label">Challenges</span>
                      </div>
                    </div>

                    <div className="module-actions">
                      <button 
                        className="btn-outline" 
                        onClick={() => setActiveTab("reports")}
                      >
                        View Reports
                      </button>
                      <button 
                        className="btn-primary" 
                        onClick={() => {
                          setActiveTab("challenges")
                          setNewChallenge(prev => ({...prev, module_id: module.id}))
                        }}
                      >
                        Report Challenge
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Timetable Tab */}
        {activeTab === "timetable" && (
          <div className="tab-content">
            <div className="section-header">
              <h2>My Weekly Timetable</h2>
              <p className="section-subtitle">View your class schedule generated from your enrolled modules</p>
            </div>

            {/* Timetable Information */}
            <div className="info-message">
              <span>ℹ️</span>
              <div>
                <strong>Note:</strong> This timetable is automatically generated based on your enrolled modules. 
                Each module has 2-4 sessions per week with random time slots and venues.
              </div>
            </div>

            {/* Attendance Summary */}
            {attendance.length > 0 && (
              <div className="attendance-summary">
                <h3>📊 Attendance Summary</h3>
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-number">{getAttendanceStats().totalClasses}</div>
                    <div className="stat-label">Total Classes</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-number">{getAttendanceStats().presentClasses}</div>
                    <div className="stat-label">Present</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-number">{getAttendanceStats().attendanceRate}%</div>
                    <div className="stat-label">Attendance Rate</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-number">{getAttendanceStats().absentClasses}</div>
                    <div className="stat-label">Absent</div>
                  </div>
                </div>
              </div>
            )}

            {timetable.length === 0 ? (
              <div className="empty-state">
                <p>No timetable generated yet. Your schedule will appear here once you have enrolled modules.</p>
                <button className="btn-primary" onClick={() => setActiveTab("modules")}>
                  View My Modules
                </button>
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
                            <p className="slot-lecturer">👨‍🏫 {slot.lecturer_name}</p>
                          </div>
                          <div className="slot-program">
                            {slot.program_code}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Recent Attendance Records */}
            {attendance.length > 0 && (
              <div className="attendance-history">
                <h3>Recent Attendance Records</h3>
                <div className="attendance-list">
                  {attendance.slice(0, 10).map((record) => (
                    <div key={record.id} className={`attendance-record status-${record.status}`}>
                      <div className="attendance-date">
                        {new Date(record.attendance_date).toLocaleDateString()}
                      </div>
                      <div className="attendance-details">
                        <strong>{record.module_name}</strong>
                        <span>{record.start_time} - {record.end_time}</span>
                        <span>📍 {record.venue}</span>
                      </div>
                      <div className={`attendance-status status-${record.status}`}>
                        {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      </div>
                    </div>
                  ))}
                </div>
                {attendance.length > 10 && (
                  <button 
                    className="btn-outline" 
                    onClick={() => setActiveTab("reports")}
                  >
                    View All Attendance Records
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Lecture Reports Tab */}
        {activeTab === "reports" && (
          <div className="tab-content">
            <div className="section-header">
              <h2>Lecture Reports</h2>
              <p className="section-subtitle">Monitor lecture reports and provide ratings</p>
            </div>

            {filteredReports.length === 0 ? (
              <div className="empty-state">
                <p>
                  {searchTerm || searchFilters.module || searchFilters.status
                    ? "No reports found matching your search criteria. Try adjusting your filters."
                    : "No lecture reports found. Reports will appear here once submitted by lecturers."
                  }
                </p>
                {(searchTerm || searchFilters.module || searchFilters.status) && (
                  <button className="btn-outline" onClick={clearSearch}>
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <div className="reports-grid">
                {filteredReports.map((report) => (
                  <div key={report.id} className="report-card">
                    <div className="report-header">
                      <h3>
                        {report.course_name || report.module_name} ({report.course_code || report.program_code})
                      </h3>
                      <span className={`status-badge status-${report.status}`}>{report.status}</span>
                    </div>

                    <div className="report-details">
                      <p>
                        <strong>Lecturer:</strong> {report.lecturer_name}
                      </p>
                      <p>
                        <strong>Module:</strong> {report.module_name}
                      </p>
                      <p>
                        <strong>Program:</strong> {report.program_name}
                      </p>
                      <p>
                        <strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}
                      </p>
                      <p>
                        <strong>Attendance:</strong> {report.actual_students_present}/{report.total_registered_students}
                      </p>
                      <p>
                        <strong>Topic:</strong> {report.topic_taught}
                      </p>
                      <p>
                        <strong>Venue:</strong> {report.venue}
                      </p>
                      <p>
                        <strong>Week:</strong> {report.week_of_reporting}
                      </p>
                    </div>

                    {report.learning_outcomes && (
                      <div className="content-section">
                        <h4>Learning Outcomes</h4>
                        <p>{report.learning_outcomes}</p>
                      </div>
                    )}

                    {report.recommendations && (
                      <div className="content-section">
                        <h4>Recommendations</h4>
                        <p>{report.recommendations}</p>
                      </div>
                    )}

                    <div className="report-actions">
                      {report.student_name && report.student_number ? (
                        <div className="attendance-signed">
                          <span className="status-badge status-present">✓ Attendance Signed</span>
                          <p>
                            <small>
                              Signed by: {report.student_name} ({report.student_number})
                            </small>
                          </p>
                        </div>
                      ) : (
                        <button className="btn-primary" onClick={() => setSigningReport(report)}>
                          Sign Attendance
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Challenges Tab */}
        {activeTab === "challenges" && (
          <div className="tab-content">
            <div className="challenges-section">
              <div className="section-header">
                <h2>My Learning Challenges</h2>
                <p className="section-subtitle">
                  Report challenges you're facing in your modules and track their status
                </p>
              </div>

              {/* Submit Challenge Form */}
              <div className="challenge-form-section">
                <h3>Report New Challenge</h3>
                <form onSubmit={submitChallenge} className="challenge-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="module">Module:</label>
                      <select
                        id="module"
                        value={newChallenge.module_id}
                        onChange={(e) => setNewChallenge({ ...newChallenge, module_id: e.target.value })}
                        required
                      >
                        <option value="">Select a module</option>
                        {modules.map((module) => (
                          <option key={module.id} value={module.id}>
                            {module.module_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="priority">Priority:</label>
                      <select
                        id="priority"
                        value={newChallenge.priority}
                        onChange={(e) => setNewChallenge({ ...newChallenge, priority: e.target.value })}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="title">Challenge Title:</label>
                    <input
                      type="text"
                      id="title"
                      value={newChallenge.title}
                      onChange={(e) => setNewChallenge({ ...newChallenge, title: e.target.value })}
                      placeholder="Brief title of your challenge"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="description">Description:</label>
                    <textarea
                      id="description"
                      value={newChallenge.description}
                      onChange={(e) => setNewChallenge({ ...newChallenge, description: e.target.value })}
                      placeholder="Describe the challenge you're facing in detail..."
                      rows="4"
                      required
                    />
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn-primary">
                      Submit Challenge
                    </button>
                  </div>
                </form>
              </div>

              {/* Challenges List */}
              <div className="challenges-list">
                <h3>My Submitted Challenges</h3>
                {filteredChallenges.length === 0 ? (
                  <div className="empty-state">
                    <p>
                      {searchTerm 
                        ? `No challenges found matching "${searchTerm}". Try a different search term.`
                        : "No challenges submitted yet. Use the form above to report your first challenge."
                      }
                    </p>
                    {searchTerm && (
                      <button className="btn-outline" onClick={clearSearch}>
                        Clear Search
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="challenges-grid">
                    {filteredChallenges.map((challenge) => (
                      <div key={challenge.id} className="challenge-card">
                        <div className="challenge-header">
                          <h3>{challenge.title}</h3>
                          <div className="challenge-meta">
                            <span className={`status-badge status-${challenge.status}`}>
                              {challenge.status}
                            </span>
                            <span className="date-badge">
                              {new Date(challenge.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="challenge-details">
                          <p>
                            <strong>Module:</strong> {challenge.module_name}
                            <span className={`type-badge priority-${challenge.priority}`}>
                              {challenge.priority}
                            </span>
                          </p>
                        </div>

                        <div className="content-section">
                          <h4>Description</h4>
                          <p>{challenge.description}</p>
                        </div>

                        {challenge.feedback && (
                          <div className="content-section">
                            <h4>Instructor Feedback</h4>
                            <p>{challenge.feedback}</p>
                          </div>
                        )}

                        <div className="challenge-actions">
                          {challenge.status === "pending" && (
                            <button
                              className="btn-outline btn-small"
                              onClick={() => updateChallengeStatus(challenge.id, "resolved")}
                            >
                              Mark as Resolved
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {signingReport && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Sign Attendance</h2>
            <p>
              Confirm your attendance for: <strong>{signingReport.module_name}</strong>
            </p>
            <p>Date: {new Date(signingReport.date_of_lecture).toLocaleDateString()}</p>

            <div className="form-group">
              <label>Your Full Name *</label>
              <input
                type="text"
                value={attendanceSignature.student_name}
                onChange={(e) =>
                  setAttendanceSignature({
                    ...attendanceSignature,
                    student_name: e.target.value,
                  })
                }
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label>Student Number *</label>
              <input
                type="text"
                value={attendanceSignature.student_number}
                onChange={(e) =>
                  setAttendanceSignature({
                    ...attendanceSignature,
                    student_number: e.target.value,
                  })
                }
                placeholder="Enter your student number"
                required
              />
            </div>

            <div className="form-actions">
              <button
                className="btn-secondary"
                onClick={() => {
                  setSigningReport(null)
                  setAttendanceSignature({ student_name: "", student_number: "" })
                }}
              >
                Cancel
              </button>
              <button className="btn-primary" onClick={() => signAttendance(signingReport.id)}>
                Confirm Attendance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentDashboard