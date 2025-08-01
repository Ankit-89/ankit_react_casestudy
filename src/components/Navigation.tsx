import React from 'react';
import { Link } from 'react-router-dom';

export const Navigation = () => (
    <nav style={{ padding: '1rem', background: '#eee' }}>
        <Link to="/board" style={{ marginRight: '1rem', color: 'black'}}>Board</Link>
        <Link to="/settings" style={{ color: 'black'}}>Settings</Link>
    </nav>
);