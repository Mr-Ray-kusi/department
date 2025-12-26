 // ============================================
        // API SERVICE - Backend Ready Implementation
        // ============================================

        class AcademicRepositoryAPI {
            constructor() {
                // Configure these for your backend
                this.baseURL = 'https://your-backend-api.com/api'; // CHANGE THIS
                this.token = null;
                this.refreshToken = null;
                this.user = null;
                
                // Development mode (set to false for production)
                this.devMode = true;
                this.devDelay = 500; // Simulate network delay
            }

            // ========== AUTHENTICATION METHODS ==========
            
            async loginStudent(studentId, password) {
                if (this.devMode) {
                    await this._simulateDelay();
                    // Simulated response for development
                    return {
                        success: true,
                        token: 'dev_jwt_token_student',
                        refreshToken: 'dev_refresh_token',
                        user: {
                            id: studentId,
                            name: 'Student User',
                            type: 'student',
                            level: '300',
                            email: 'student@university.edu'
                        }
                    };
                }
                
                try {
                    const response = await fetch(`${this.baseURL}/auth/student/login`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ studentId, password })
                    });
                    
                    if (!response.ok) {
                        throw new Error(`Login failed: ${response.status}`);
                    }
                    
                    const data = await response.json();
                    
                    if (data.token) {
                        this._setAuthTokens(data.token, data.refreshToken);
                        this.user = data.user;
                        this._storeUserSession();
                    }
                    
                    return data;
                } catch (error) {
                    console.error('Login error:', error);
                    return {
                        success: false,
                        message: 'Network error. Please try again.'
                    };
                }
            }

            async loginAdmin(username, password) {
                if (this.devMode) {
                    await this._simulateDelay();
                    // Simulated response for development
                    return {
                        success: true,
                        token: 'dev_jwt_token_admin',
                        refreshToken: 'dev_refresh_token',
                        user: {
                            id: 'admin',
                            name: 'Department Admin',
                            type: 'admin',
                            email: 'admin@department.edu'
                        }
                    };
                }
                
                try {
                    const response = await fetch(`${this.baseURL}/auth/admin/login`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ username, password })
                    });
                    
                    if (!response.ok) {
                        throw new Error(`Login failed: ${response.status}`);
                    }
                    
                    const data = await response.json();
                    
                    if (data.token) {
                        this._setAuthTokens(data.token, data.refreshToken);
                        this.user = data.user;
                        this._storeUserSession();
                    }
                    
                    return data;
                } catch (error) {
                    console.error('Admin login error:', error);
                    return {
                        success: false,
                        message: 'Network error. Please try again.'
                    };
                }
            }

            async logout() {
                if (!this.devMode) {
                    try {
                        await fetch(`${this.baseURL}/auth/logout`, {
                            method: 'POST',
                            headers: this._getAuthHeaders()
                        });
                    } catch (error) {
                        console.error('Logout error:', error);
                    }
                }
                
                this._clearAuthTokens();
                this.user = null;
                this._clearUserSession();
            }

            async refreshAuthToken() {
                if (!this.refreshToken) return false;
                
                try {
                    const response = await fetch(`${this.baseURL}/auth/refresh`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ refreshToken: this.refreshToken })
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        this._setAuthTokens(data.token, data.refreshToken);
                        return true;
                    }
                } catch (error) {
                    console.error('Token refresh failed:', error);
                }
                
                return false;
            }

            // ========== MATERIALS METHODS ==========
            
            async getMaterials(filters = {}) {
                if (this.devMode) {
                    await this._simulateDelay();
                    // Return sample data for development
                    return this._getSampleMaterials(filters);
                }
                
                try {
                    const query = new URLSearchParams(filters).toString();
                    const response = await fetch(`${this.baseURL}/materials?${query}`, {
                        headers: this._getAuthHeaders()
                    });
                    
                    if (response.status === 401) {
                        const refreshed = await this.refreshAuthToken();
                        if (refreshed) {
                            return this.getMaterials(filters);
                        }
                        throw new Error('Session expired. Please login again.');
                    }
                    
                    if (!response.ok) {
                        throw new Error(`Failed to fetch materials: ${response.status}`);
                    }
                    
                    return await response.json();
                } catch (error) {
                    console.error('Get materials error:', error);
                    throw error;
                }
            }

            async getMaterialById(id) {
                if (this.devMode) {
                    await this._simulateDelay();
                    // Return sample material
                    const materials = this._getSampleMaterials();
                    return materials.find(m => m.id === id) || null;
                }
                
                try {
                    const response = await fetch(`${this.baseURL}/materials/${id}`, {
                        headers: this._getAuthHeaders()
                    });
                    
                    if (response.status === 401) {
                        const refreshed = await this.refreshAuthToken();
                        if (refreshed) {
                            return this.getMaterialById(id);
                        }
                        throw new Error('Session expired. Please login again.');
                    }
                    
                    if (!response.ok) {
                        throw new Error(`Failed to fetch material: ${response.status}`);
                    }
                    
                    return await response.json();
                } catch (error) {
                    console.error('Get material error:', error);
                    throw error;
                }
            }

            async uploadMaterial(formData) {
                if (this.devMode) {
                    await this._simulateDelay();
                    // Simulate upload success
                    return {
                        success: true,
                        message: 'Material uploaded successfully (dev mode)',
                        materialId: Date.now()
                    };
                }
                
                try {
                    const response = await fetch(`${this.baseURL}/materials`, {
                        method: 'POST',
                        headers: this._getAuthHeaders(),
                        body: formData
                    });
                    
                    if (response.status === 401) {
                        const refreshed = await this.refreshAuthToken();
                        if (refreshed) {
                            return this.uploadMaterial(formData);
                        }
                        throw new Error('Session expired. Please login again.');
                    }
                    
                    if (!response.ok) {
                        const error = await response.json();
                        throw new Error(error.message || `Upload failed: ${response.status}`);
                    }
                    
                    return await response.json();
                } catch (error) {
                    console.error('Upload error:', error);
                    throw error;
                }
            }

            async downloadMaterial(materialId) {
                if (this.devMode) {
                    await this._simulateDelay();
                    // Generate a sample file for download
                    this._generateSampleFile(materialId);
                    return { success: true };
                }
                
                try {
                    const response = await fetch(`${this.baseURL}/materials/${materialId}/download`, {
                        headers: this._getAuthHeaders()
                    });
                    
                    if (response.status === 401) {
                        const refreshed = await this.refreshAuthToken();
                        if (refreshed) {
                            return this.downloadMaterial(materialId);
                        }
                        throw new Error('Session expired. Please login again.');
                    }
                    
                    if (!response.ok) {
                        throw new Error(`Download failed: ${response.status}`);
                    }
                    
                    // Handle the file download
                    const blob = await response.blob();
                    const filename = response.headers.get('Content-Disposition')
                        ?.split('filename=')[1]
                        ?.replace(/"/g, '') || `material-${materialId}.pdf`;
                    
                    this._downloadBlob(blob, filename);
                    return { success: true };
                } catch (error) {
                    console.error('Download error:', error);
                    throw error;
                }
            }

            async toggleFavorite(materialId) {
                if (this.devMode) {
                    await this._simulateDelay();
                    return { success: true, favorited: Math.random() > 0.5 };
                }
                
                try {
                    const response = await fetch(`${this.baseURL}/materials/${materialId}/favorite`, {
                        method: 'POST',
                        headers: this._getAuthHeaders()
                    });
                    
                    if (response.status === 401) {
                        const refreshed = await this.refreshAuthToken();
                        if (refreshed) {
                            return this.toggleFavorite(materialId);
                        }
                        throw new Error('Session expired. Please login again.');
                    }
                    
                    if (!response.ok) {
                        throw new Error(`Favorite toggle failed: ${response.status}`);
                    }
                    
                    return await response.json();
                } catch (error) {
                    console.error('Toggle favorite error:', error);
                    throw error;
                }
            }

            async getFavorites() {
                if (this.devMode) {
                    await this._simulateDelay();
                    const materials = this._getSampleMaterials();
                    return materials.slice(0, 3); // Return first 3 as favorites
                }
                
                try {
                    const response = await fetch(`${this.baseURL}/student/favorites`, {
                        headers: this._getAuthHeaders()
                    });
                    
                    if (response.status === 401) {
                        const refreshed = await this.refreshAuthToken();
                        if (refreshed) {
                            return this.getFavorites();
                        }
                        throw new Error('Session expired. Please login again.');
                    }
                    
                    if (!response.ok) {
                        throw new Error(`Failed to fetch favorites: ${response.status}`);
                    }
                    
                    return await response.json();
                } catch (error) {
                    console.error('Get favorites error:', error);
                    throw error;
                }
            }

            // ========== DASHBOARD METHODS ==========
            
            async getStudentDashboard() {
                if (this.devMode) {
                    await this._simulateDelay();
                    return {
                        stats: {
                            pastQuestions: 24,
                            lectureNotes: 42,
                            slides: 18,
                            downloads: 12
                        },
                        recommended: this._getSampleMaterials().slice(0, 3)
                    };
                }
                
                try {
                    const response = await fetch(`${this.baseURL}/student/dashboard`, {
                        headers: this._getAuthHeaders()
                    });
                    
                    if (response.status === 401) {
                        const refreshed = await this.refreshAuthToken();
                        if (refreshed) {
                            return this.getStudentDashboard();
                        }
                        throw new Error('Session expired. Please login again.');
                    }
                    
                    if (!response.ok) {
                        throw new Error(`Failed to fetch dashboard: ${response.status}`);
                    }
                    
                    return await response.json();
                } catch (error) {
                    console.error('Get dashboard error:', error);
                    throw error;
                }
            }

            async getAdminDashboard() {
                if (this.devMode) {
                    await this._simulateDelay();
                    return {
                        stats: {
                            pastQuestions: 24,
                            lectureNotes: 42,
                            slides: 18,
                            totalMaterials: 84
                        },
                        recentUploads: this._getSampleMaterials().slice(0, 5)
                    };
                }
                
                try {
                    const response = await fetch(`${this.baseURL}/admin/dashboard`, {
                        headers: this._getAuthHeaders()
                    });
                    
                    if (response.status === 401) {
                        const refreshed = await this.refreshAuthToken();
                        if (refreshed) {
                            return this.getAdminDashboard();
                        }
                        throw new Error('Session expired. Please login again.');
                    }
                    
                    if (!response.ok) {
                        throw new Error(`Failed to fetch admin dashboard: ${response.status}`);
                    }
                    
                    return await response.json();
                } catch (error) {
                    console.error('Get admin dashboard error:', error);
                    throw error;
                }
            }

            async getStudentCount() {
                if (this.devMode) {
                    await this._simulateDelay();
                    return { count: 156 };
                }
                
                try {
                    const response = await fetch(`${this.baseURL}/admin/students/count`, {
                        headers: this._getAuthHeaders()
                    });
                    
                    if (response.status === 401) {
                        const refreshed = await this.refreshAuthToken();
                        if (refreshed) {
                            return this.getStudentCount();
                        }
                        throw new Error('Session expired. Please login again.');
                    }
                    
                    if (!response.ok) {
                        throw new Error(`Failed to fetch student count: ${response.status}`);
                    }
                    
                    return await response.json();
                } catch (error) {
                    console.error('Get student count error:', error);
                    throw error;
                }
            }

            // ========== HELPER METHODS ==========
            
            _getAuthHeaders() {
                const headers = {
                    'Authorization': `Bearer ${this.token}`
                };
                
                if (!(this._getCurrentFormData() instanceof FormData)) {
                    headers['Content-Type'] = 'application/json';
                }
                
                return headers;
            }

            _setAuthTokens(token, refreshToken) {
                this.token = token;
                this.refreshToken = refreshToken;
                
                // Store in sessionStorage (not localStorage for security)
                sessionStorage.setItem('ar_token', token);
                sessionStorage.setItem('ar_refresh_token', refreshToken);
            }

            _clearAuthTokens() {
                this.token = null;
                this.refreshToken = null;
                sessionStorage.removeItem('ar_token');
                sessionStorage.removeItem('ar_refresh_token');
                sessionStorage.removeItem('ar_user');
            }

            _storeUserSession() {
                if (this.user) {
                    sessionStorage.setItem('ar_user', JSON.stringify(this.user));
                }
            }

            _clearUserSession() {
                sessionStorage.removeItem('ar_user');
            }

            restoreSession() {
                const token = sessionStorage.getItem('ar_token');
                const refreshToken = sessionStorage.getItem('ar_refresh_token');
                const userJson = sessionStorage.getItem('ar_user');
                
                if (token && userJson) {
                    this.token = token;
                    this.refreshToken = refreshToken;
                    this.user = JSON.parse(userJson);
                    return true;
                }
                
                return false;
            }

            _getCurrentFormData() {
                // Helper to check if we're sending FormData
                return new FormData();
            }

            async _simulateDelay() {
                return new Promise(resolve => setTimeout(resolve, this.devDelay));
            }

            _getSampleMaterials(filters = {}) {
                const sampleMaterials = [
                    {
                        id: 1,
                        type: 'past-question',
                        courseCode: 'CSC 101',
                        courseTitle: 'Introduction to Computer Science',
                        level: '100',
                        semester: '1',
                        academicYear: '2022/2023',
                        lecturer: 'Dr. John Smith',
                        uploadDate: '2023-10-15',
                        fileName: 'csc101_past_questions_2022.pdf',
                        description: 'Past questions for 2022/2023 session',
                        downloads: 42,
                        favorites: 15,
                        fileSize: '2.4 MB',
                        isFavorited: false
                    },
                    {
                        id: 2,
                        type: 'lecture-note',
                        courseCode: 'MTH 101',
                        courseTitle: 'Elementary Mathematics I',
                        level: '100',
                        semester: '1',
                        academicYear: '2022/2023',
                        lecturer: 'Prof. Jane Doe',
                        uploadDate: '2023-10-10',
                        fileName: 'mth101_lecture_notes.pdf',
                        description: 'Complete lecture notes for the course',
                        downloads: 38,
                        favorites: 22,
                        fileSize: '3.1 MB',
                        isFavorited: true
                    },
                    {
                        id: 3,
                        type: 'slide',
                        courseCode: 'PHY 101',
                        courseTitle: 'General Physics I',
                        level: '100',
                        semester: '1',
                        academicYear: '2022/2023',
                        lecturer: 'Dr. Robert Johnson',
                        uploadDate: '2023-10-05',
                        fileName: 'phy101_slides_lecture1-5.pptx',
                        description: 'Slides for lectures 1 to 5',
                        downloads: 56,
                        favorites: 18,
                        fileSize: '4.7 MB',
                        isFavorited: false
                    },
                    {
                        id: 4,
                        type: 'past-question',
                        courseCode: 'CSC 201',
                        courseTitle: 'Data Structures',
                        level: '200',
                        semester: '2',
                        academicYear: '2021/2022',
                        lecturer: 'Dr. Sarah Williams',
                        uploadDate: '2023-09-28',
                        fileName: 'csc201_past_questions.pdf',
                        description: 'Past exam questions from 2019-2021',
                        downloads: 31,
                        favorites: 12,
                        fileSize: '1.8 MB',
                        isFavorited: true
                    }
                ];

                // Apply filters
                let filtered = sampleMaterials;
                
                if (filters.type && filters.type !== 'all') {
                    filtered = filtered.filter(m => m.type === filters.type);
                }
                
                if (filters.level && filters.level !== 'all') {
                    filtered = filtered.filter(m => m.level === filters.level);
                }
                
                if (filters.semester && filters.semester !== 'all') {
                    filtered = filtered.filter(m => m.semester === filters.semester);
                }
                
                if (filters.search) {
                    const searchTerm = filters.search.toLowerCase();
                    filtered = filtered.filter(m => 
                        m.courseCode.toLowerCase().includes(searchTerm) ||
                        m.courseTitle.toLowerCase().includes(searchTerm) ||
                        m.lecturer.toLowerCase().includes(searchTerm)
                    );
                }
                
                return filtered;
            }

            _generateSampleFile(materialId) {
                const content = `Sample file for material ${materialId}\nGenerated by Academic Repository System\nDate: ${new Date().toLocaleDateString()}`;
                const blob = new Blob([content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                
                const a = document.createElement('a');
                a.href = url;
                a.download = `material-${materialId}.txt`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }

            _downloadBlob(blob, filename) {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }

            // ========== VALIDATION METHODS ==========
            
            validateEmail(email) {
                const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return re.test(email);
            }

            validatePassword(password) {
                return password.length >= 8;
            }

            sanitizeInput(input) {
                if (typeof input !== 'string') return input;
                return input.trim().replace(/[<>]/g, '');
            }
        }

        // ============================================
        // APPLICATION STATE MANAGEMENT
        // ============================================

        class AppState {
            constructor() {
                this.api = new AcademicRepositoryAPI();
                this.currentUser = null;
                this.currentPage = null;
                this.currentFilters = {};
                this.currentDownloadMaterial = null;
                this.isLoading = false;
            }

            setLoading(state) {
                this.isLoading = state;
                const loadingEl = document.getElementById('loading-state');
                const errorEl = document.getElementById('error-state');
                
                if (loadingEl) loadingEl.style.display = state ? 'block' : 'none';
                if (errorEl) errorEl.style.display = 'none';
                
                // Disable/enable buttons
                document.querySelectorAll('button[type="submit"]').forEach(btn => {
                    btn.disabled = state;
                    if (state) {
                        btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${btn.textContent}`;
                    }
                });
            }

            showError(message) {
                this.setLoading(false);
                const errorEl = document.getElementById('error-state');
                const errorText = document.getElementById('error-message-text');
                
                if (errorEl && errorText) {
                    errorText.textContent = message;
                    errorEl.style.display = 'block';
                }
                
                console.error('App Error:', message);
            }

            showSuccess(message, title = 'Success') {
                const modalTitle = document.getElementById('modal-title');
                const modalMessage = document.getElementById('modal-message');
                const modal = document.getElementById('success-modal');
                
                if (modalTitle && modalMessage && modal) {
                    modalTitle.textContent = title;
                    modalMessage.textContent = message;
                    modal.classList.add('active');
                }
            }

            async initialize() {
                try {
                    // Restore session if exists
                    const hasSession = this.api.restoreSession();
                    
                    if (hasSession && this.api.user) {
                        this.currentUser = this.api.user;
                        await this.showApp();
                    } else {
                        this.showLogin();
                    }
                    
                    // Set current year in footer
                    document.getElementById('current-year').textContent = new Date().getFullYear();
                    
                } catch (error) {
                    console.error('Initialization error:', error);
                    this.showLogin();
                }
            }

            showLogin() {
                document.getElementById('login-page').style.display = 'flex';
                document.getElementById('app-container').style.display = 'none';
                this.currentUser = null;
            }

            async showApp() {
                if (!this.currentUser) {
                    this.showLogin();
                    return;
                }

                document.getElementById('login-page').style.display = 'none';
                document.getElementById('app-container').style.display = 'block';
                
                // Update UI based on user type
                this.updateUserUI();
                
                // Load initial data
                await this.loadInitialData();
            }

            updateUserUI() {
                const user = this.currentUser;
                const avatar = document.getElementById('user-avatar');
                const userName = document.getElementById('user-name');
                const userRole = document.getElementById('user-role');
                const welcomeName = document.getElementById('welcome-student-name');
                const footerRole = document.getElementById('footer-role');
                const studentNav = document.getElementById('student-nav');
                const adminNav = document.getElementById('admin-nav');

                if (!user) return;

                userName.textContent = user.name || 'User';
                userRole.textContent = user.type === 'admin' ? 'Administrator' : 'Student';
                
                if (welcomeName) {
                    welcomeName.textContent = `Welcome, ${user.name || 'Student'}!`;
                }
                
                if (footerRole) {
                    footerRole.textContent = user.type === 'admin' 
                        ? 'For department use only. All data is securely managed.' 
                        : 'Academic materials for students. Secure access enabled.';
                }

                if (avatar) {
                    avatar.className = 'user-avatar ' + (user.type === 'admin' ? 'president-avatar' : 'student-avatar');
                    avatar.innerHTML = user.type === 'admin' 
                        ? '<i class="fas fa-user-tie"></i>' 
                        : '<i class="fas fa-user-graduate"></i>';
                }

                if (studentNav) studentNav.style.display = user.type === 'student' ? 'block' : 'none';
                if (adminNav) adminNav.style.display = user.type === 'admin' ? 'block' : 'none';

                // Switch to appropriate dashboard
                if (user.type === 'student') {
                    this.switchPage('student-dashboard-page');
                } else {
                    this.switchPage('dashboard-page');
                }
            }

            async loadInitialData() {
                this.setLoading(true);
                
                try {
                    if (this.currentUser.type === 'student') {
                        await this.loadStudentDashboard();
                    } else {
                        await this.loadAdminDashboard();
                        await this.loadStudentCount();
                    }
                } catch (error) {
                    this.showError(`Failed to load initial data: ${error.message}`);
                } finally {
                    this.setLoading(false);
                }
            }

            async loadStudentDashboard() {
                try {
                    const dashboard = await this.api.getStudentDashboard();
                    this.renderStudentDashboard(dashboard);
                } catch (error) {
                    throw new Error(`Failed to load student dashboard: ${error.message}`);
                }
            }

            async loadAdminDashboard() {
                try {
                    const dashboard = await this.api.getAdminDashboard();
                    this.renderAdminDashboard(dashboard);
                } catch (error) {
                    throw new Error(`Failed to load admin dashboard: ${error.message}`);
                }
            }

            async loadStudentCount() {
                try {
                    const data = await this.api.getStudentCount();
                    document.getElementById('registered-students-count').textContent = 
                        `${data.count} students registered`;
                } catch (error) {
                    console.error('Failed to load student count:', error);
                }
            }

            async loadMaterials(filters = {}, isStudentView = true) {
                this.setLoading(true);
                
                try {
                    const materials = await this.api.getMaterials(filters);
                    
                    if (isStudentView) {
                        this.renderStudentMaterials(materials);
                    } else {
                        this.renderAdminMaterials(materials);
                    }
                    
                    return materials;
                } catch (error) {
                    this.showError(`Failed to load materials: ${error.message}`);
                    return [];
                } finally {
                    this.setLoading(false);
                }
            }

            async loadFavorites() {
                this.setLoading(true);
                
                try {
                    const favorites = await this.api.getFavorites();
                    this.renderFavorites(favorites);
                } catch (error) {
                    this.showError(`Failed to load favorites: ${error.message}`);
                } finally {
                    this.setLoading(false);
                }
            }

            // ========== RENDER METHODS ==========
            
            renderStudentDashboard(dashboard) {
                // Update stats
                const statsHtml = `
                    <div class="quick-stat">
                        <i class="fas fa-file-alt"></i>
                        <h3>${dashboard.stats.pastQuestions}</h3>
                        <p>Past Questions Available</p>
                    </div>
                    
                    <div class="quick-stat">
                        <i class="fas fa-book"></i>
                        <h3>${dashboard.stats.lectureNotes}</h3>
                        <p>Lecture Notes Available</p>
                    </div>
                    
                    <div class="quick-stat">
                        <i class="fas fa-presentation"></i>
                        <h3>${dashboard.stats.slides}</h3>
                        <p>Slides Available</p>
                    </div>
                    
                    <div class="quick-stat">
                        <i class="fas fa-download"></i>
                        <h3>${dashboard.stats.downloads}</h3>
                        <p>Your Downloads</p>
                    </div>
                `;
                
                document.getElementById('student-stats').innerHTML = statsHtml;
                
                // Update download stats
                const total = dashboard.stats.pastQuestions + dashboard.stats.lectureNotes + dashboard.stats.slides;
                const downloadStatsHtml = `
                    <div class="download-stat">
                        <h3>${total}</h3>
                        <p>Total Materials Available</p>
                    </div>
                    <div class="download-stat">
                        <h3>${dashboard.stats.pastQuestions + dashboard.stats.lectureNotes + dashboard.stats.slides}</h3>
                        <p>For All Levels</p>
                    </div>
                    <div class="download-stat">
                        <h3>Unlimited</h3>
                        <p>Free Downloads</p>
                    </div>
                `;
                
                const downloadStatsEl = document.getElementById('student-download-stats');
                if (downloadStatsEl) {
                    downloadStatsEl.innerHTML = downloadStatsHtml;
                }
                
                // Render recommended materials
                this.renderRecommendedMaterials(dashboard.recommended);
            }

            renderAdminDashboard(dashboard) {
                // Update stats
                const statsHtml = `
                    <div class="stat-card">
                        <div class="stat-icon past-questions">
                            <i class="fas fa-file-alt"></i>
                        </div>
                        <div class="stat-details">
                            <h3>${dashboard.stats.pastQuestions}</h3>
                            <p>Past Questions</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon lecture-notes">
                            <i class="fas fa-book"></i>
                        </div>
                        <div class="stat-details">
                            <h3>${dashboard.stats.lectureNotes}</h3>
                            <p>Lecture Notes</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon slides">
                            <i class="fas fa-presentation"></i>
                        </div>
                        <div class="stat-details">
                            <h3>${dashboard.stats.slides}</h3>
                            <p>Slides</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon" style="background-color: var(--warning);">
                            <i class="fas fa-layer-group"></i>
                        </div>
                        <div class="stat-details">
                            <h3>${dashboard.stats.totalMaterials}</h3>
                            <p>Total Materials</p>
                        </div>
                    </div>
                `;
                
                document.getElementById('admin-stats').innerHTML = statsHtml;
                
                // Render recent uploads
                this.renderRecentMaterials(dashboard.recentUploads);
            }

            renderRecommendedMaterials(materials) {
                const container = document.getElementById('student-recommended-materials');
                
                if (!materials || materials.length === 0) {
                    container.innerHTML = `
                        <div style="text-align: center; padding: 20px; color: #777;">
                            <p>No recommended materials for you yet.</p>
                            <p>Browse all materials to find what you need.</p>
                        </div>
                    `;
                    return;
                }
                
                let html = '';
                materials.forEach(material => {
                    html += `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; border-bottom: 1px solid #eee;">
                            <div style="display: flex; align-items: center; gap: 15px;">
                                <div style="font-size: 1.5rem; color: ${this.getMaterialColor(material.type)}">
                                    <i class="${this.getMaterialIcon(material.type)}"></i>
                                </div>
                                <div>
                                    <h4 style="margin-bottom: 5px;">${material.courseCode} - ${material.courseTitle}</h4>
                                    <p style="color: #777; font-size: 0.9rem;">
                                        ${material.level} Level • Semester ${material.semester} • ${material.downloads} downloads • ${material.fileSize || ''}
                                    </p>
                                </div>
                            </div>
                            <button class="btn-outline btn-outline-student download-recommended-btn" data-id="${material.id}" style="padding: 5px 15px;">
                                <i class="fas fa-download"></i> Download
                            </button>
                        </div>
                    `;
                });
                
                container.innerHTML = html;
                
                // Add event listeners
                container.querySelectorAll('.download-recommended-btn').forEach(btn => {
                    btn.addEventListener('click', async (e) => {
                        const materialId = parseInt(e.target.closest('button').dataset.id);
                        await this.initiateDownload(materialId);
                    });
                });
            }

            renderRecentMaterials(materials) {
                const container = document.getElementById('recent-materials');
                
                if (!materials || materials.length === 0) {
                    container.innerHTML = `
                        <div style="text-align: center; padding: 20px; color: #777;">
                            <p>No materials uploaded yet.</p>
                            <p>Click "Quick Upload" to add your first material.</p>
                        </div>
                    `;
                    return;
                }
                
                let html = '';
                materials.forEach(material => {
                    html += `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; border-bottom: 1px solid #eee;">
                            <div style="display: flex; align-items: center; gap: 15px;">
                                <div style="font-size: 1.5rem; color: ${this.getMaterialColor(material.type)}">
                                    <i class="${this.getMaterialIcon(material.type)}"></i>
                                </div>
                                <div>
                                    <h4 style="margin-bottom: 5px;">${material.courseCode} - ${material.courseTitle}</h4>
                                    <p style="color: #777; font-size: 0.9rem;">
                                        ${material.level} Level • Semester ${material.semester} • ${material.uploadDate} • ${material.fileSize || ''}
                                    </p>
                                </div>
                            </div>
                            <a href="#" class="btn-outline view-material-btn" data-id="${material.id}" style="padding: 5px 15px;">View</a>
                        </div>
                    `;
                });
                
                container.innerHTML = html;
            }

            renderStudentMaterials(materials) {
                const container = document.getElementById('student-materials-container');
                
                if (!materials || materials.length === 0) {
                    container.innerHTML = `
                        <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                            <i class="fas fa-inbox" style="font-size: 4rem; color: #ddd; margin-bottom: 20px;"></i>
                            <h3>No materials found</h3>
                            <p>Try adjusting your filters or check back later.</p>
                        </div>
                    `;
                    return;
                }
                
                let html = '';
                materials.forEach(material => {
                    const typeClass = this.getMaterialTypeClass(material.type);
                    const typeText = this.getMaterialTypeText(material.type);
                    
                    html += `
                        <div class="material-card" data-id="${material.id}">
                            <div class="material-header">
                                <div>
                                    <h4>${material.courseCode}</h4>
                                    <p>${material.level} Level</p>
                                </div>
                                <span class="material-type ${typeClass}">${typeText}</span>
                            </div>
                            <div class="material-body">
                                <h3 class="material-title">${material.courseTitle}</h3>
                                <div class="material-meta">
                                    <span>Semester ${material.semester}</span>
                                    <span>${material.academicYear}</span>
                                </div>
                                <p>${material.description || 'No description provided.'}</p>
                                <div class="material-meta" style="margin-top: 15px;">
                                    <span><i class="fas fa-user"></i> ${material.lecturer || 'Not specified'}</span>
                                    <span><i class="fas fa-download"></i> ${material.downloads} downloads</span>
                                </div>
                                <div class="material-meta">
                                    <span><i class="fas fa-file"></i> ${material.fileSize || 'N/A'}</span>
                                    <span><i class="fas fa-calendar"></i> ${material.uploadDate}</span>
                                </div>
                                <div class="material-actions">
                                    <button class="btn-outline btn-outline-student download-btn" data-id="${material.id}">
                                        <i class="fas fa-download"></i> Download
                                    </button>
                                    <button class="btn-outline btn-outline-student favorite-btn" data-id="${material.id}">
                                        <i class="fas fa-heart${material.isFavorited ? '' : '-o'}"></i> ${material.isFavorited ? 'Favorited' : 'Favorite'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                });
                
                container.innerHTML = html;
                
                // Add event listeners
                this.attachMaterialEventListeners(container, true);
            }

            renderAdminMaterials(materials) {
                const container = document.getElementById('materials-container');
                
                if (!materials || materials.length === 0) {
                    container.innerHTML = `
                        <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                            <i class="fas fa-inbox" style="font-size: 4rem; color: #ddd; margin-bottom: 20px;"></i>
                            <h3>No materials found</h3>
                            <p>Try adjusting your filters or upload new materials.</p>
                        </div>
                    `;
                    return;
                }
                
                let html = '';
                materials.forEach(material => {
                    const typeClass = this.getMaterialTypeClass(material.type);
                    const typeText = this.getMaterialTypeText(material.type);
                    
                    html += `
                        <div class="material-card" data-id="${material.id}">
                            <div class="material-header">
                                <div>
                                    <h4>${material.courseCode}</h4>
                                    <p>${material.level} Level</p>
                                </div>
                                <span class="material-type ${typeClass}">${typeText}</span>
                            </div>
                            <div class="material-body">
                                <h3 class="material-title">${material.courseTitle}</h3>
                                <div class="material-meta">
                                    <span>Semester ${material.semester}</span>
                                    <span>${material.academicYear}</span>
                                </div>
                                <p>${material.description || 'No description provided.'}</p>
                                <div class="material-meta" style="margin-top: 15px;">
                                    <span><i class="fas fa-user"></i> ${material.lecturer || 'Not specified'}</span>
                                    <span><i class="fas fa-file"></i> ${material.fileSize || 'N/A'}</span>
                                </div>
                                <div class="material-meta">
                                    <span><i class="fas fa-download"></i> ${material.downloads} downloads</span>
                                    <span><i class="fas fa-heart"></i> ${material.favorites} favorites</span>
                                </div>
                                <div class="material-actions">
                                    <button class="btn-outline view-btn" data-id="${material.id}"><i class="fas fa-eye"></i> Preview</button>
                                    <button class="btn-outline edit-btn" data-id="${material.id}"><i class="fas fa-edit"></i> Edit</button>
                                </div>
                            </div>
                        </div>
                    `;
                });
                
                container.innerHTML = html;
                
                // Add event listeners
                this.attachMaterialEventListeners(container, false);
            }

            renderFavorites(materials) {
                const container = document.getElementById('favorites-container');
                
                if (!materials || materials.length === 0) {
                    container.innerHTML = `
                        <p style="text-align: center; padding: 40px; color: #777;">
                            <i class="fas fa-heart" style="font-size: 3rem; color: #ddd; margin-bottom: 20px; display: block;"></i>
                            You haven't favorited any materials yet.<br>
                            Click the heart icon on any material to add it here.
                        </p>
                    `;
                    return;
                }
                
                let html = '<div class="materials-grid">';
                materials.forEach(material => {
                    const typeClass = this.getMaterialTypeClass(material.type);
                    const typeText = this.getMaterialTypeText(material.type);
                    
                    html += `
                        <div class="material-card" data-id="${material.id}">
                            <div class="material-header">
                                <div>
                                    <h4>${material.courseCode}</h4>
                                    <p>${material.level} Level</p>
                                </div>
                                <span class="material-type ${typeClass}">${typeText}</span>
                            </div>
                            <div class="material-body">
                                <h3 class="material-title">${material.courseTitle}</h3>
                                <div class="material-meta">
                                    <span>Semester ${material.semester}</span>
                                    <span>${material.academicYear}</span>
                                </div>
                                <p>${material.description || 'No description provided.'}</p>
                                <div class="material-meta" style="margin-top: 15px;">
                                    <span><i class="fas fa-user"></i> ${material.lecturer || 'Not specified'}</span>
                                    <span><i class="fas fa-download"></i> ${material.downloads} downloads</span>
                                </div>
                                <div class="material-meta">
                                    <span><i class="fas fa-file"></i> ${material.fileSize || 'N/A'}</span>
                                    <span><i class="fas fa-calendar"></i> ${material.uploadDate}</span>
                                </div>
                                <div class="material-actions">
                                    <button class="btn-outline btn-outline-student download-btn" data-id="${material.id}">
                                        <i class="fas fa-download"></i> Download
                                    </button>
                                    <button class="btn-outline btn-outline-student favorite-btn" data-id="${material.id}">
                                        <i class="fas fa-heart"></i> Remove
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                });
                html += '</div>';
                
                container.innerHTML = html;
                
                // Add event listeners
                this.attachMaterialEventListeners(container, true);
            }

            // ========== EVENT HANDLERS ==========
            
            attachMaterialEventListeners(container, isStudentView) {
                // Download buttons
                container.querySelectorAll('.download-btn').forEach(btn => {
                    btn.addEventListener('click', async (e) => {
                        const materialId = parseInt(e.target.closest('button').dataset.id);
                        await this.initiateDownload(materialId);
                    });
                });
                
                // Favorite buttons (student view only)
                if (isStudentView) {
                    container.querySelectorAll('.favorite-btn').forEach(btn => {
                        btn.addEventListener('click', async (e) => {
                            const materialId = parseInt(e.target.closest('button').dataset.id);
                            await this.toggleFavorite(materialId, e.target.closest('button'));
                        });
                    });
                }
                
                // View buttons (admin view only)
                if (!isStudentView) {
                    container.querySelectorAll('.view-btn').forEach(btn => {
                        btn.addEventListener('click', (e) => {
                            const materialId = parseInt(e.target.closest('button').dataset.id);
                            this.showError('View functionality requires backend implementation.');
                        });
                    });
                    
                    container.querySelectorAll('.edit-btn').forEach(btn => {
                        btn.addEventListener('click', (e) => {
                            const materialId = parseInt(e.target.closest('button').dataset.id);
                            this.showError('Edit functionality requires backend implementation.');
                        });
                    });
                }
            }

            async initiateDownload(materialId) {
                this.setLoading(true);
                
                try {
                    const material = await this.api.getMaterialById(materialId);
                    
                    if (!material) {
                        throw new Error('Material not found');
                    }
                    
                    this.currentDownloadMaterial = material;
                    
                    // Show download modal
                    document.getElementById('download-message').textContent = 
                        `You are about to download: ${material.courseCode} - ${material.courseTitle} (${material.fileSize || 'Unknown size'})`;
                    document.getElementById('download-modal').classList.add('active');
                    
                } catch (error) {
                    this.showError(`Failed to prepare download: ${error.message}`);
                } finally {
                    this.setLoading(false);
                }
            }

            async performDownload() {
                if (!this.currentDownloadMaterial) return;
                
                this.setLoading(true);
                
                try {
                    await this.api.downloadMaterial(this.currentDownloadMaterial.id);
                    this.showSuccess(`Successfully downloaded ${this.currentDownloadMaterial.courseCode}`);
                    
                    // Refresh dashboard if needed
                    if (this.currentUser.type === 'student') {
                        await this.loadStudentDashboard();
                    }
                    
                } catch (error) {
                    this.showError(`Download failed: ${error.message}`);
                } finally {
                    this.setLoading(false);
                    this.currentDownloadMaterial = null;
                    document.getElementById('download-modal').classList.remove('active');
                }
            }

            async toggleFavorite(materialId, buttonElement) {
                this.setLoading(true);
                
                try {
                    const result = await this.api.toggleFavorite(materialId);
                    
                    if (result.success) {
                        // Update button appearance
                        const icon = buttonElement.querySelector('i');
                        const text = buttonElement.querySelector('span') || buttonElement;
                        
                        if (result.favorited) {
                            icon.className = 'fas fa-heart';
                            if (text.textContent.includes('Favorite')) {
                                text.textContent = text.textContent.replace('Favorite', 'Favorited');
                            }
                        } else {
                            icon.className = 'fas fa-heart-o';
                            if (text.textContent.includes('Favorited')) {
                                text.textContent = text.textContent.replace('Favorited', 'Favorite');
                            }
                            
                            // If on favorites page, remove the card
                            if (this.currentPage === 'student-favorites-page') {
                                buttonElement.closest('.material-card').remove();
                                
                                // Check if empty
                                const container = document.getElementById('favorites-container');
                                if (container.querySelectorAll('.material-card').length === 0) {
                                    this.renderFavorites([]);
                                }
                            }
                        }
                    }
                    
                } catch (error) {
                    this.showError(`Failed to update favorite: ${error.message}`);
                } finally {
                    this.setLoading(false);
                }
            }

            async handleUpload(formData) {
                this.setLoading(true);
                const errorEl = document.getElementById('upload-error');
                const successEl = document.getElementById('upload-success');
                
                if (errorEl) errorEl.style.display = 'none';
                if (successEl) successEl.style.display = 'none';
                
                try {
                    const result = await this.api.uploadMaterial(formData);
                    
                    if (result.success) {
                        // Show success message
                        if (successEl) {
                            successEl.textContent = result.message || 'Material uploaded successfully!';
                            successEl.style.display = 'block';
                        }
                        
                        // Reset form
                        document.getElementById('upload-form').reset();
                        document.getElementById('file-name').textContent = '';
                        
                        // Refresh materials if on materials page
                        if (this.currentPage === 'materials-page') {
                            await this.loadMaterials({}, false);
                        }
                        
                        // Refresh dashboard
                        if (this.currentUser.type === 'admin') {
                            await this.loadAdminDashboard();
                        }
                        
                    } else {
                        throw new Error(result.message || 'Upload failed');
                    }
                    
                } catch (error) {
                    if (errorEl) {
                        errorEl.textContent = error.message;
                        errorEl.style.display = 'block';
                    }
                    console.error('Upload error:', error);
                } finally {
                    this.setLoading(false);
                }
            }

            // ========== NAVIGATION ==========
            
            switchPage(pageId) {
                this.currentPage = pageId;
                
                // Hide all pages
                document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
                
                // Show selected page
                document.getElementById(pageId).classList.add('active');
                
                // Update navigation
                document.querySelectorAll('.nav-links a').forEach(link => link.classList.remove('active'));
                
                const navId = pageId.replace('-page', '');
                const navLink = document.getElementById(`nav-${navId}`);
                if (navLink) navLink.classList.add('active');
                
                // Load page-specific data
                this.loadPageData(pageId);
            }

            async loadPageData(pageId) {
                switch(pageId) {
                    case 'student-dashboard-page':
                        await this.loadStudentDashboard();
                        break;
                    case 'student-materials-page':
                        await this.loadMaterials(this.getStudentFilters(), true);
                        break;
                    case 'student-favorites-page':
                        await this.loadFavorites();
                        break;
                    case 'dashboard-page':
                        await this.loadAdminDashboard();
                        break;
                    case 'materials-page':
                        await this.loadMaterials(this.getAdminFilters(), false);
                        break;
                    case 'manage-page':
                        await this.loadStudentCount();
                        break;
                }
            }

            getStudentFilters() {
                return {
                    type: document.getElementById('student-filter-type').value,
                    level: document.getElementById('student-filter-level').value,
                    semester: document.getElementById('student-filter-semester').value,
                    search: document.getElementById('student-search').value
                };
            }

            getAdminFilters() {
                return {
                    type: document.getElementById('filter-type').value,
                    level: document.getElementById('filter-level').value,
                    semester: document.getElementById('filter-semester').value,
                    search: document.getElementById('search').value
                };
            }

            // ========== UTILITY METHODS ==========
            
            getMaterialColor(type) {
                switch(type) {
                    case 'past-question': return 'var(--accent)';
                    case 'lecture-note': return 'var(--secondary)';
                    case 'slide': return 'var(--success)';
                    default: return 'var(--dark)';
                }
            }

            getMaterialIcon(type) {
                switch(type) {
                    case 'past-question': return 'fas fa-file-alt';
                    case 'lecture-note': return 'fas fa-book';
                    case 'slide': return 'fas fa-presentation';
                    default: return 'fas fa-file';
                }
            }

            getMaterialTypeClass(type) {
                switch(type) {
                    case 'past-question': return 'past-question';
                    case 'lecture-note': return 'lecture-note';
                    case 'slide': return 'slide';
                    default: return '';
                }
            }

            getMaterialTypeText(type) {
                switch(type) {
                    case 'past-question': return 'Past Question';
                    case 'lecture-note': return 'Lecture Note';
                    case 'slide': return 'Slide';
                    default: return 'Material';
                }
            }
        }

        // ============================================
        // APPLICATION INITIALIZATION
        // ============================================

        // Create global app instance
        const app = new AppState();

        // Initialize when DOM is loaded
        document.addEventListener('DOMContentLoaded', () => {
            // Initialize app
            app.initialize();
            
            // Set up event listeners
            setupEventListeners();
        });

        function setupEventListeners() {
            // ========== LOGIN PAGE EVENTS ==========
            
            // Login tab switching
            document.querySelectorAll('.login-tab').forEach(tab => {
                tab.addEventListener('click', function() {
                    const tabName = this.dataset.tab;
                    
                    // Update active tab
                    document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
                    this.classList.add('active');
                    
                    // Show corresponding form
                    document.querySelectorAll('.login-form').forEach(form => form.classList.remove('active'));
                    
                    if (tabName === 'student-login') {
                        document.getElementById('student-login-form').classList.add('active');
                    } else if (tabName === 'admin-login') {
                        document.getElementById('admin-login-form').classList.add('active');
                    }
                });
            });

            // Student login form
            document.getElementById('student-login-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const studentId = document.getElementById('student-id').value;
                const password = document.getElementById('student-password').value;
                
                // Basic validation
                if (!studentId || !password) {
                    alert('Please enter both student ID and password');
                    return;
                }
                
                app.setLoading(true);
                
                try {
                    const result = await app.api.loginStudent(studentId, password);
                    
                    if (result.success) {
                        app.currentUser = result.user;
                        await app.showApp();
                    } else {
                        alert(result.message || 'Login failed. Please check your credentials.');
                    }
                } catch (error) {
                    app.showError(`Login error: ${error.message}`);
                } finally {
                    app.setLoading(false);
                }
            });

            // Admin login form
            document.getElementById('admin-login-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const username = document.getElementById('admin-username').value;
                const password = document.getElementById('admin-password').value;
                
                // Basic validation
                if (!username || !password) {
                    alert('Please enter both username and password');
                    return;
                }
                
                app.setLoading(true);
                
                try {
                    const result = await app.api.loginAdmin(username, password);
                    
                    if (result.success) {
                        app.currentUser = result.user;
                        await app.showApp();
                    } else {
                        alert(result.message || 'Login failed. Please check your credentials.');
                    }
                } catch (error) {
                    app.showError(`Login error: ${error.message}`);
                } finally {
                    app.setLoading(false);
                }
            });

            // ========== NAVIGATION EVENTS ==========
            
            // Student navigation
            document.getElementById('nav-student-dashboard').addEventListener('click', (e) => {
                e.preventDefault();
                if (app.currentUser?.type === 'student') {
                    app.switchPage('student-dashboard-page');
                }
            });
            
            document.getElementById('nav-student-materials').addEventListener('click', (e) => {
                e.preventDefault();
                if (app.currentUser?.type === 'student') {
                    app.switchPage('student-materials-page');
                }
            });
            
            document.getElementById('nav-student-favorites').addEventListener('click', (e) => {
                e.preventDefault();
                if (app.currentUser?.type === 'student') {
                    app.switchPage('student-favorites-page');
                }
            });
            
            document.getElementById('nav-student-help').addEventListener('click', (e) => {
                e.preventDefault();
                if (app.currentUser?.type === 'student') {
                    app.switchPage('student-help-page');
                }
            });

            // Admin navigation
            document.getElementById('nav-dashboard').addEventListener('click', (e) => {
                e.preventDefault();
                if (app.currentUser?.type === 'admin') {
                    app.switchPage('dashboard-page');
                }
            });
            
            document.getElementById('nav-upload').addEventListener('click', (e) => {
                e.preventDefault();
                if (app.currentUser?.type === 'admin') {
                    app.switchPage('upload-page');
                }
            });
            
            document.getElementById('nav-materials').addEventListener('click', (e) => {
                e.preventDefault();
                if (app.currentUser?.type === 'admin') {
                    app.switchPage('materials-page');
                }
            });
            
            document.getElementById('nav-manage').addEventListener('click', (e) => {
                e.preventDefault();
                if (app.currentUser?.type === 'admin') {
                    app.switchPage('manage-page');
                }
            });

            // ========== FILTER EVENTS ==========
            
            // Student filters
            document.getElementById('student-filter-type').addEventListener('change', () => {
                app.loadMaterials(app.getStudentFilters(), true);
            });
            
            document.getElementById('student-filter-level').addEventListener('change', () => {
                app.loadMaterials(app.getStudentFilters(), true);
            });
            
            document.getElementById('student-filter-semester').addEventListener('change', () => {
                app.loadMaterials(app.getStudentFilters(), true);
            });
            
            document.getElementById('student-search').addEventListener('input', () => {
                // Debounce search
                clearTimeout(app.searchTimeout);
                app.searchTimeout = setTimeout(() => {
                    app.loadMaterials(app.getStudentFilters(), true);
                }, 300);
            });

            // Admin filters
            document.getElementById('filter-type').addEventListener('change', () => {
                app.loadMaterials(app.getAdminFilters(), false);
            });
            
            document.getElementById('filter-level').addEventListener('change', () => {
                app.loadMaterials(app.getAdminFilters(), false);
            });
            
            document.getElementById('filter-semester').addEventListener('change', () => {
                app.loadMaterials(app.getAdminFilters(), false);
            });
            
            document.getElementById('search').addEventListener('input', () => {
                // Debounce search
                clearTimeout(app.searchTimeout);
                app.searchTimeout = setTimeout(() => {
                    app.loadMaterials(app.getAdminFilters(), false);
                }, 300);
            });

            // ========== UPLOAD FORM EVENTS ==========
            
            // File upload area
            document.getElementById('file-upload-area').addEventListener('click', () => {
                document.getElementById('file-input').click();
            });
            
            document.getElementById('file-input').addEventListener('change', function() {
                if (this.files.length > 0) {
                    const file = this.files[0];
                    const fileSize = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
                    document.getElementById('file-name').textContent = `Selected: ${file.name} (${fileSize})`;
                }
            });

            // Upload form submission
            document.getElementById('upload-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                // Validate form
                const materialType = document.getElementById('material-type').value;
                const courseCode = document.getElementById('course-code').value;
                const courseTitle = document.getElementById('course-title').value;
                const level = document.getElementById('level').value;
                const semester = document.getElementById('semester').value;
                const academicYear = document.getElementById('academic-year').value;
                const fileInput = document.getElementById('file-input');
                
                if (!materialType || !courseCode || !courseTitle || !level || !semester || !academicYear) {
                    alert('Please fill in all required fields');
                    return;
                }
                
                if (fileInput.files.length === 0) {
                    alert('Please select a file to upload');
                    return;
                }
                
                // Create form data
                const formData = new FormData();
                formData.append('type', materialType);
                formData.append('courseCode', courseCode);
                formData.append('courseTitle', courseTitle);
                formData.append('level', level);
                formData.append('semester', semester);
                formData.append('academicYear', academicYear);
                formData.append('lecturer', document.getElementById('lecturer').value);
                formData.append('description', document.getElementById('description').value);
                formData.append('file', fileInput.files[0]);
                
                // Handle upload
                await app.handleUpload(formData);
            });

            // ========== MODAL EVENTS ==========
            
            // Close modals
            document.querySelectorAll('.close-modal').forEach(button => {
                button.addEventListener('click', () => {
                    document.querySelectorAll('.modal').forEach(modal => {
                        modal.classList.remove('active');
                    });
                });
            });
            
            // Start download button
            document.getElementById('start-download-btn').addEventListener('click', async () => {
                await app.performDownload();
            });
            
            // Close modal when clicking outside
            document.querySelectorAll('.modal').forEach(modal => {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        modal.classList.remove('active');
                    }
                });
            });

            // ========== OTHER EVENTS ==========
            
            // Logout button
            document.getElementById('logout-btn').addEventListener('click', async () => {
                await app.api.logout();
                app.showLogin();
            });
            
            // Home logo
            document.getElementById('home-logo').addEventListener('click', () => {
                if (app.currentUser?.type === 'student') {
                    app.switchPage('student-dashboard-page');
                } else if (app.currentUser?.type === 'admin') {
                    app.switchPage('dashboard-page');
                }
            });
            
            // Quick upload button
            document.getElementById('quick-upload-btn').addEventListener('click', () => {
                if (app.currentUser?.type === 'admin') {
                    app.switchPage('upload-page');
                }
            });
            
            // View students button
            document.getElementById('view-students-btn').addEventListener('click', () => {
                app.showError('Student management is handled through the backend administration panel.');
            });
            
            // Show student signup/login
            document.getElementById('show-student-signup').addEventListener('click', (e) => {
                e.preventDefault();
                alert('Student registration is handled by the department. Please contact the department office.');
            });
            
            document.getElementById('show-student-login').addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelector('.login-tab[data-tab="student-login"]').click();
            });
        }

        // ============================================
        // SECURITY NOTES FOR BACKEND DEVELOPERS
        // ============================================
        /*
        IMPORTANT SECURITY IMPLEMENTATIONS NEEDED:
        
        1. AUTHENTICATION:
           - Use JWT tokens with short expiration (15-30 minutes)
           - Implement refresh tokens stored in HTTP-only cookies
           - Hash passwords using bcrypt or Argon2
           - Implement rate limiting on login endpoints
        
        2. AUTHORIZATION:
           - Role-based access control (RBAC)
           - Validate user permissions for all endpoints
           - Check ownership for student-specific operations
        
        3. INPUT VALIDATION:
           - Validate all inputs server-side
           - Sanitize file uploads (check MIME types, scan for malware)
           - Use parameterized queries to prevent SQL injection
        
        4. FILE HANDLING:
           - Store files outside web root
           - Generate secure download URLs with expiration
           - Implement virus scanning for uploaded files
           - Set appropriate file size limits
        
        5. SESSION MANAGEMENT:
           - Store sessions server-side or in secure Redis cache
           - Implement proper logout that invalidates tokens
           - Monitor for suspicious activity
        
        6. DATA PROTECTION:
           - Encrypt sensitive data at rest
           - Use HTTPS for all communications
           - Implement CORS policies
           - Regular security audits and penetration testing
        
        7. ERROR HANDLING:
           - Don't expose sensitive error details to clients
           - Log errors server-side for monitoring
           - Implement proper error responses
        
        BACKEND CONFIGURATION:
        1. Update api.baseURL in AcademicRepositoryAPI constructor
        2. Set devMode to false for production
        3. Configure CORS properly on backend
        4. Set up proper database with migrations
        5. Implement all API endpoints as defined in the service methods
        
        DEPLOYMENT CHECKLIST:
        [ ] Set up HTTPS (SSL/TLS certificates)
        [ ] Configure proper CORS headers
        [ ] Set up database with backups
        [ ] Configure file storage (S3 or secure local storage)
        [ ] Set up monitoring and logging
        [ ] Perform security audit
        [ ] Load testing for expected user count
        */
  
