import React, { useState } from 'react';
import ActionButton from '../common/ActionButton';
import Card from '../common/Card';

const VerifyButton = ({ onVerify, loading = false }) => {
  const [result, setResult] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async () => {
    setIsVerifying(true);
    try {
      const verifyResult = await onVerify();
      setResult(verifyResult);
    } catch (err) {
      setResult({
        valid: false,
        message: 'Verification failed: ' + err.message,
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Card className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900">Audit Chain Integrity</h3>

      {/* Verify Button */}
      <ActionButton
        label="🔍 Verify Audit Chain"
        variant="primary"
        size="lg"
        fullWidth
        onClick={handleVerify}
        loading={isVerifying || loading}
      />

      {/* Result */}
      {result && (
        <div
          className={`p-4 rounded-lg border-2 ${
            result.valid
              ? 'bg-green-50 border-green-300'
              : 'bg-red-50 border-red-300'
          }`}
        >
          <div className="flex items-start space-x-3">
            <span className="text-3xl">
              {result.valid ? '✓' : '✗'}
            </span>
            <div>
              <p className={`font-bold ${result.valid ? 'text-green-700' : 'text-red-700'}`}>
                {result.valid ? 'Chain Valid' : 'Chain Broken'}
              </p>
              <p className="text-sm text-gray-700 mt-1">
                {result.message || (result.valid ? 'All audit logs are intact and tamper-proof.' : 'Tampering detected!')}
              </p>
              {result.details && (
                <details className="mt-2 text-xs text-gray-600">
                  <summary className="cursor-pointer font-semibold">Details</summary>
                  <pre className="mt-2 bg-gray-100 p-2 rounded overflow-auto">
                    {JSON.stringify(result.details, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Info */}
      <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
        <p>
          The verification process checks that all audit log entries are correctly linked via SHA-256 hashing.
          Any tampering will break the chain and be detected immediately.
        </p>
      </div>
    </Card>
  );
};

export default VerifyButton;
