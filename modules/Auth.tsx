import React from 'react';
import { useProject } from '../contexts/ProjectContext';
import Button from '../components/Button';
import Card from '../components/Card';
import { IconCpu } from '../constants';

const Auth: React.FC = () => {
    const { login } = useProject(); 
    
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
            <Card className="p-8 max-w-sm w-full animate-slide-in-up bg-white shadow-xl border border-gray-200">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center bg-[var(--color-primary)] p-3 rounded-xl mb-4 shadow-md shadow-indigo-200">
                        <IconCpu className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">OnLineEverywhere</h1>
                    <p className="text-gray-500 mt-1">AI Marketing Suite</p>
                </div>
                
                <p className="text-center text-sm text-gray-500 mb-6 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    This is a developer build. Click below to bypass authentication and access the application.
                </p>

                <Button className="w-full" size="lg" onClick={login}>
                    Proceed to App
                </Button>
            </Card>
        </div>
    );
};

export default Auth;