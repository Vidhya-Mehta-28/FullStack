import React from 'react';
import { Container, Row, Col, Card, Alert, Badge } from 'react-bootstrap';
import { FiAward, FiActivity, FiZap, FiTarget, FiTrendingUp } from 'react-icons/fi';

const ResultPage = () => {
    // Simulated participant results
    const myResults = [
        { event: "Hackathon 2026", rank: 1, prize: "$1000", status: "Winner" },
        { event: "Robo Wars", rank: 4, prize: "-", status: "Participation" }
    ];

    return (
        <div className="py-4 animate-fade-in">
            <div className="mb-5">
                <Badge bg="transparent" className="border border-opacity-25 px-3 py-2 mb-3 rounded-pill text-uppercase fw-bold ls-1" style={{ color: 'var(--accent-primary)', borderColor: 'var(--accent-primary)' }}>
                    Operational History
                </Badge>
                <h1 className="fw-bold display-5 text-white mb-2">My <span className="text-gradient">Performance</span></h1>
                <p className="text-white-50 mb-0 ls-1">Tracking your tactical achievements and sector standings.</p>
            </div>

            <Row className="justify-content-center">
                <Col lg={10}>
                    {myResults.map((result, idx) => (
                        <Card key={idx} className="glass-panel mb-4 border-0 overflow-hidden hover-lift">
                            <div className="d-flex flex-wrap align-items-center p-4">
                                <div className={`p-4 rounded-4 me-4`} style={{ background: result.rank <= 3 ? 'rgba(191, 122, 255, 0.1)' : 'rgba(255, 255, 255, 0.05)', color: result.rank <= 3 ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.5)' }}>
                                    {result.rank <= 3 ? <FiAward size={32} /> : <FiActivity size={32} />}
                                </div>
                                <div className="flex-grow-1 min-w-200">
                                    <h3 className="fw-bold text-white mb-1">{result.event}</h3>
                                    <div className="d-flex align-items-center gap-3">
                                        <Badge bg="transparent" className={`py-2 px-3 rounded-pill border`} style={result.rank <= 3 ? { borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' } : { borderColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.5)' }}>
                                            {result.status}
                                        </Badge>
                                        {result.prize !== '-' && (
                                            <span className="fw-bold small d-flex align-items-center gap-1" style={{ color: 'var(--accent-secondary)' }}>
                                                <FiZap /> {result.prize}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="text-end ms-auto mt-3 mt-md-0">
                                    <div className="small text-white-50 text-uppercase ls-1 fw-bold mb-1">Sector Rank</div>
                                    <h1 className="fw-bold text-white mb-0 display-4">#{result.rank}</h1>
                                </div>
                            </div>
                            <div className="progress-bar-thin" style={{ background: result.rank <= 3 ? 'linear-gradient(90deg, transparent, var(--accent-primary), transparent)' : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)' }}></div>
                        </Card>
                    ))}

                    <div className="glass-panel border-white border-opacity-5 text-center py-5 mt-5">
                        <div className="p-4 bg-white bg-opacity-5 d-inline-block rounded-circle mb-4">
                            <FiTrendingUp style={{ color: 'var(--accent-primary)', opacity: 0.5 }} size={32} />
                        </div>
                        <h4 className="text-white-50 fw-bold">CONTINUE THE MISSION</h4>
                        <p className="text-white-50 max-w-400 mx-auto px-3">
                            Execute more operational protocols to expand your tactical history. Every mission is a new opportunity for excellence.
                        </p>
                    </div>
                </Col>
            </Row>

            <style dangerouslySetInnerHTML={{
                __html: `
                .progress-bar-thin { height: 2px; width: 100%; opacity: 0.5; }
                .ls-1 { letter-spacing: 1px; }
                .min-w-200 { min-width: 200px; }
                .max-w-400 { max-width: 400px; }
            `}} />
        </div>
    );
};

export default ResultPage;
