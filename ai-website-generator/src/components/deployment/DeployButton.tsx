// src/components/deployment/DeployButton.tsx

import React, { useState } from 'react';
import { Rocket, Loader2, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import { triggerGitHubDeploy } from '../../services/deployment/githubDeploy';
import type { GeneratedFile } from '../../types';

interface DeployButtonProps {
  files: GeneratedFile[];
  disabled?: boolean;
}

export default function DeployButton({ files, disabled }: DeployButtonProps) {
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployStatus, setDeployStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message?: string;
    workflowUrl?: string;
  }>({ type: 'idle' });
  const [showConfigModal, setShowConfigModal] = useState(false);

  // Get deployment config from localStorage
  const getDeploymentConfig = () => {
    try {
      const config = localStorage.getItem('github_deploy_config');
      if (config) {
        return JSON.parse(config);
      }
    } catch (error) {
      console.error('Failed to parse deployment config:', error);
    }
    return null;
  };

  const handleDeploy = async () => {
    // Check if files are available
    if (!files || files.length === 0) {
      setDeployStatus({
        type: 'error',
        message: 'No files to deploy. Please generate a project first.',
      });
      return;
    }

    // Get deployment configuration
    const config = getDeploymentConfig();
    if (!config || !config.githubToken || !config.repoOwner || !config.repoName) {
      setShowConfigModal(true);
      return;
    }

    setIsDeploying(true);
    setDeployStatus({ type: 'idle' });

    try {
      const result = await triggerGitHubDeploy(files, config);

      if (result.success) {
        setDeployStatus({
          type: 'success',
          message: result.message,
          workflowUrl: result.workflowUrl,
        });

        // Auto-hide success message after 10 seconds
        setTimeout(() => {
          setDeployStatus({ type: 'idle' });
        }, 10000);
      } else {
        setDeployStatus({
          type: 'error',
          message: result.error || result.message,
        });
      }
    } catch (error) {
      setDeployStatus({
        type: 'error',
        message: error instanceof Error ? error.message : 'Deployment failed',
      });
    } finally {
      setIsDeploying(false);
    }
  };

  const saveConfig = (config: { githubToken: string; repoOwner: string; repoName: string }) => {
    localStorage.setItem('github_deploy_config', JSON.stringify(config));
    setShowConfigModal(false);
  };

  return (
    <>
      <div className="relative">
        <button
          onClick={handleDeploy}
          disabled={disabled || isDeploying || !files || files.length === 0}
          className={`
            px-4 py-2 rounded-lg font-medium text-white
            flex items-center gap-2 transition-all
            ${
              disabled || isDeploying || !files || files.length === 0
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
            }
          `}
          title="Deploy to EC2"
        >
          {isDeploying ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Deploying...
            </>
          ) : (
            <>
              <Rocket className="w-4 h-4" />
              Deploy to EC2
            </>
          )}
        </button>

        {/* Status Message */}
        {deployStatus.type !== 'idle' && (
          <div
            className={`
              absolute top-full left-0 mt-2 w-80 p-3 rounded-lg shadow-lg z-50
              ${deployStatus.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}
            `}
          >
            <div className="flex items-start gap-2">
              {deployStatus.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    deployStatus.type === 'success' ? 'text-green-900' : 'text-red-900'
                  }`}
                >
                  {deployStatus.message}
                </p>
                {deployStatus.workflowUrl && (
                  <a
                    href={deployStatus.workflowUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 mt-1"
                  >
                    View deployment status
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <button
                onClick={() => setDeployStatus({ type: 'idle' })}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Configuration Modal */}
      {showConfigModal && (
        <DeployConfigModal onSave={saveConfig} onClose={() => setShowConfigModal(false)} />
      )}
    </>
  );
}

// Configuration Modal Component
function DeployConfigModal({
  onSave,
  onClose,
}: {
  onSave: (config: { githubToken: string; repoOwner: string; repoName: string }) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem('github_deploy_config');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { githubToken: '', repoOwner: '', repoName: '' };
      }
    }
    return { githubToken: '', repoOwner: '', repoName: '' };
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-gray-900 mb-4">GitHub Deployment Configuration</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              GitHub Personal Access Token
            </label>
            <input
              type="password"
              value={formData.githubToken}
              onChange={(e) => setFormData({ ...formData, githubToken: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="ghp_xxxxxxxxxxxxx"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Create at:{' '}
              <a
                href="https://github.com/settings/tokens/new"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                GitHub Settings → Tokens
              </a>
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Repository Owner</label>
            <input
              type="text"
              value={formData.repoOwner}
              onChange={(e) => setFormData({ ...formData, repoOwner: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="your-username"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Repository Name</label>
            <input
              type="text"
              value={formData.repoName}
              onChange={(e) => setFormData({ ...formData, repoName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Mcarify_github"
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Save Configuration
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
