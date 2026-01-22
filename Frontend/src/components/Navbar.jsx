import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import { FiHexagon, FiLogIn, FiMenu, FiZap } from 'react-icons/fi';

const Navigation = () => {
    return (
        <Navbar expand="lg" className="glass-panel mt-3 mx-4 py-3 sticky-top border-white border-opacity-5 shadow-2xl animate-fade-in">
            <Container fluid>
                <Navbar.Brand as={NavLink} to="/" className="d-flex align-items-center gap-2 fw-bold fs-4">
                    <div className="logo-glow-box p-1 rounded-3" style={{ background: 'rgba(191, 122, 255, 0.1)' }}>
                        <FiHexagon size={28} className="icon-glow" style={{ color: 'var(--accent-primary)', filter: 'drop-shadow(0 0 8px var(--accent-glow))' }} />
                    </div>
                    <span className="text-white ls-2 fw-black tracking-tighter">FROLIC</span>
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="basic-navbar-nav" className="border-0 shadow-none">
                    <FiMenu size={24} className="text-white" />
                </Navbar.Toggle>

                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="mx-auto gap-3 fw-bold ls-1">
                        <Nav.Link as={NavLink} to="/" end className="navbar-link">Home</Nav.Link>
                        <Nav.Link as={NavLink} to="/events" className="navbar-link">Events</Nav.Link>
                        <Nav.Link as={NavLink} to="/institutes" className="navbar-link">Institutes</Nav.Link>
                        <Nav.Link as={NavLink} to="/departments" className="navbar-link">Departments</Nav.Link>
                        <Nav.Link as={NavLink} to="/winners" className="navbar-link">Winners</Nav.Link>
                    </Nav>
                    <Nav>
                        <Button as={NavLink} to="/login" className="btn-primary d-flex align-items-center gap-2 px-4 shadow-glow border-0 transition-300">
                            <FiZap /> LOGIN
                        </Button>
                    </Nav>
                </Navbar.Collapse>
            </Container>

            <style dangerouslySetInnerHTML={{
                __html: `
                .ls-2 { letter-spacing: 2px; }
                .tracking-tighter { letter-spacing: -0.05em; }
                .fw-black { font-weight: 900; }
                
                .logo-glow-box { background: rgba(191, 122, 255, 0.1); }
                .icon-glow { filter: drop-shadow(0 0 8px var(--accent-glow)); }
                
                .navbar-link {
                    color: #dcd7ff !important;
                    padding: 8px 20px !important;
                    border-radius: 12px;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    font-size: 0.9rem;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }
                
                .navbar-link:hover {
                    color: var(--accent-secondary) !important;
                    background: rgba(255, 255, 255, 0.05);
                    transform: translateY(-2px);
                    text-shadow: 0 0 8px var(--neon-cyan-glow);
                }
                
                .navbar-link.active {
                    color: #fff !important;
                    background: rgba(191, 122, 255, 0.15);
                    box-shadow: inset 0 0 15px rgba(191, 122, 255, 0.1), 0 0 10px var(--accent-glow);
                    border: 1px solid rgba(191, 122, 255, 0.2);
                }
                
                .shadow-glow { box-shadow: 0 0 20px var(--accent-glow); }
                .transition-300 { transition: all 0.3s ease; }
                .transition-300:hover { transform: scale(1.05); }
            `}} />
        </Navbar>
    );
};

export default Navigation;
