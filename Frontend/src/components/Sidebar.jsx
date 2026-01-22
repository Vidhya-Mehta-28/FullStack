import React from 'react';
import { Nav } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import { FiHome, FiUsers, FiCalendar, FiAward, FiLogOut, FiLayout, FiActivity, FiLayers } from 'react-icons/fi';

const Sidebar = () => {
    return (
        <div className="glass-panel h-100 d-flex flex-column p-4 m-3 me-0 border-white border-opacity-5 shadow-2xl sidebar-container">
            <div className="mb-5 px-3">
                <div className="d-flex align-items-center gap-3 mb-1">
                    <div className="p-2 rounded-3 shadow-glow" style={{ background: 'var(--accent-primary)' }}>
                        <FiLayout className="text-black" size={24} />
                    </div>
                    <div>
                        <h5 className="fw-bold mb-0 text-white ls-1">FROLIC</h5>
                        <small className="fw-bold text-uppercase ls-2" style={{ fontSize: '0.6rem', color: 'var(--accent-secondary)' }}>Command Center</small>
                    </div>
                </div>
            </div>

            <Nav className="flex-column gap-2 flex-grow-1">
                <Nav.Link as={NavLink} to="/admin/dashboard" className="sidebar-link">
                    <FiHome size={18} /> <span>Dashboard</span>
                </Nav.Link>
                <Nav.Link as={NavLink} to="/admin/institutes" className="sidebar-link">
                    <FiLayers size={18} /> <span>Institutes</span>
                </Nav.Link>
                <Nav.Link as={NavLink} to="/admin/departments" className="sidebar-link">
                    <FiActivity size={18} /> <span>Departments</span>
                </Nav.Link>
                <Nav.Link as={NavLink} to="/admin/events" className="sidebar-link">
                    <FiCalendar size={18} /> <span>Events</span>
                </Nav.Link>
                <Nav.Link as={NavLink} to="/admin/participants" className="sidebar-link">
                    <FiUsers size={18} /> <span>Participants</span>
                </Nav.Link>
                <Nav.Link as={NavLink} to="/admin/winners" className="sidebar-link">
                    <FiAward size={18} /> <span>Winners</span>
                </Nav.Link>
            </Nav>

            <div className="mt-auto pt-4 border-top border-white border-opacity-5">
                <Nav.Link as={NavLink} to="/login" className="logout-link">
                    <FiLogOut size={18} /> <span>Logout</span>
                </Nav.Link>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .sidebar-container { width: 260px; border-radius: 24px; position: sticky; top: 1rem; height: calc(100vh - 2rem); border: 1px solid rgba(191, 122, 255, 0.05) !important; }
                .shadow-glow { box-shadow: 0 0 15px var(--accent-glow); }
                
                .sidebar-link {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 12px 20px;
                    border-radius: 12px;
                    color: #dcd7ff !important;
                    font-weight: 500;
                    transition: all 0.3s ease;
                    border: 1px solid transparent;
                }
                
                .sidebar-link:hover {
                    color: var(--accent-secondary) !important;
                    background: rgba(255, 255, 255, 0.03);
                    transform: translateX(4px);
                    text-shadow: 0 0 5px var(--neon-cyan-glow);
                }
                
                .sidebar-link.active {
                    color: #fff !important;
                    background: rgba(191, 122, 255, 0.15);
                    border-color: rgba(191, 122, 255, 0.3);
                    box-shadow: inset 0 0 10px rgba(191, 122, 255, 0.1), 0 0 15px rgba(191, 122, 255, 0.1);
                }
                
                .sidebar-link.active svg { color: var(--accent-primary); filter: drop-shadow(0 0 8px var(--accent-glow)); }
                
                .logout-link {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 12px 20px;
                    border-radius: 12px;
                    color: #ff4d4d !important;
                    background: rgba(255, 77, 77, 0.05);
                    font-weight: 600;
                    transition: all 0.3s ease;
                }
                
                .logout-link:hover {
                    background: rgba(255, 77, 77, 0.1);
                    transform: translateY(-2px);
                    box-shadow: 0 0 10px rgba(255, 77, 77, 0.2);
                }
                
                .ls-1 { letter-spacing: 1px; }
                .ls-2 { letter-spacing: 2px; }
            `}} />
        </div>
    );
};

export default Sidebar;
