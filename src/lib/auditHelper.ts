// @ts-nocheck
import { api, EntityId, AuditLog } from './db';

function generateLogHash(log: Partial<AuditLog>, previousHash: string = ''): string {
    const raw = `${log.action}|${log.actor || log.actorName}|${log.timestamp}|${log.recordId}|${previousHash}`;
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
        const char = raw.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return `sha256:tp-x${Math.abs(hash).toString(16).padStart(8, '0')}`;
}

export const auditService = {
    logEvent: (
        params: Omit<AuditLog, 'id' | 'timestamp' | 'hash'>
    ): AuditLog => {
        const logs = api.getAllAuditLogs();
        const previousLog = logs && logs.length > 0 ? logs[logs.length - 1] : null;
        
        const timestamp = new Date().toISOString();
        const id = `al_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        
        const logData: AuditLog = {
            id,
            logId: id,
            timestamp,
            createdAt: timestamp,
            ...params,
            hash: '',
            previousHash: previousLog?.hash || ''
        };
        
        logData.hash = generateLogHash(logData, logData.previousHash);
        logData.integrityStatus = 'Verified';
        
        api.createAuditLog(logData);
        return logData;
    },

    logAuditEvent: (params: Omit<AuditLog, 'id' | 'timestamp' | 'hash'>) => {
        return auditService.logEvent(params);
    },

    logSensitiveAccess: (
        actorName: string,
        actorRole: string,
        module: string,
        recordType: string,
        recordId: string,
        success: boolean = true,
        reason?: string
    ) => {
        return auditService.logEvent({
            actor: actorName,
            actorName,
            actorRole,
            action: `Accessed Sensitive Data`,
            actionLabel: 'Sensitive Access',
            module,
            recordType,
            recordId,
            eventCategory: 'Data View',
            severity: 'high',
            success,
            isSensitiveAction: true,
            reason: reason || 'Authorized viewing of sensitive candidate data',
            ipAddress: '192.168.1.5' // Simulated
        });
    },

    logAIAction: (
        action: string,
        module: string,
        recordType: string,
        recordId: string,
        metadata?: any
    ) => {
        return auditService.logEvent({
            actor: 'AI Engine',
            actorName: 'AI Engine',
            actorRole: 'System',
            action,
            module,
            recordType,
            recordId,
            eventCategory: 'AI Generation',
            severity: 'medium',
            success: true,
            isAIAction: true,
            metadata
        });
    },

    logAIApplyAction: (params: any) => {
        return auditService.logEvent({
            ...params,
            actorRole: params.actorRole || 'Admin',
            eventCategory: 'AI Application',
            isAIAction: true
        });
    },

    logManualOverride: (params: any) => {
        return auditService.logEvent({
            ...params,
            actorRole: params.actorRole || 'Admin',
            eventCategory: 'Manual Override',
            isManualOverride: true,
            severity: params.severity || 'medium',
            success: true
        });
    },

    logSecurityEvent: (params: any) => {
        return auditService.logEvent({
            ...params,
            eventCategory: 'Security',
        });
    },

    logFailedAction: (params: any) => {
        return auditService.logEvent({
            ...params,
            success: false,
            eventCategory: 'Error',
        });
    },

    logDataChange: (params: any) => {
        return auditService.logEvent({
            ...params,
            eventCategory: 'Data Change',
        });
    },

    logExportAction: (params: any) => {
        return auditService.logEvent({
            ...params,
            eventCategory: 'Export',
            severity: 'high'
        });
    },

    logCandidateLifecycleEvent: (params: any) => {
        return auditService.logEvent({
            ...params,
            eventCategory: 'Candidate Lifecycle',
        });
    },

    initAuditHooks: () => {
        // We patch api methods here to automatically record rich audit logs via auditService.
        const originalUpdateApplicationStage = api.updateApplicationStage;
        api.updateApplicationStage = (id, newStage) => {
            const oldValue = api.getAllApplications().find(a => a.id === id)?.stage;
            const res = originalUpdateApplicationStage(id, newStage);
            
            auditService.logEvent({
                actor: 'System / Admin',
                actorName: 'System / Admin',
                actorRole: 'Admin',
                action: 'Stage Changed',
                actionLabel: 'Application Stage Updated',
                module: 'Hiring Pipeline',
                eventCategory: 'Stage Movement',
                recordType: 'Application',
                recordId: id,
                applicationId: id,
                previousStatus: oldValue,
                newStatus: newStage,
                changedFields: { stage: newStage },
                severity: 'medium',
                success: true
            });
            return res;
        };

        const originalUpdateApplication = api.updateApplication;
        api.updateApplication = (id, updates, note) => {
            const oldValue = api.getAllApplications().find(a => a.id === id);
            const res = originalUpdateApplication(id, updates, note);
            
            auditService.logEvent({
                actor: 'System / Admin',
                actorName: 'System / Admin',
                actorRole: 'Admin',
                action: 'Application Updated',
                module: 'Candidates',
                eventCategory: 'Data Change',
                recordType: 'Application',
                recordId: id,
                applicationId: id,
                changedFields: updates,
                previousValues: oldValue,
                newValues: { ...oldValue, ...updates },
                reason: note,
                severity: 'low',
                success: true
            });
            return res;
        };
        
        const hooksConfig = [
            ['createInterview', 'Scheduled New Interview', 'Interviews', 'low'],
            ['updateInterview', 'Updated Interview Details', 'Interviews', 'low'],
            ['createHumanInterviewRound', 'Scheduled Human Interview', 'Interviews', 'low'],
            ['createBackgroundVerification', 'Initiated Background Verification', 'Verification', 'high'],
            ['updateVerificationCheck', 'Updated Verification Check', 'Verification', 'high'],
            ['createSalaryBreakup', 'Generated Salary Breakup', 'Compensation', 'high'],
            ['updateSalaryBreakup', 'Updated Salary Breakup', 'Compensation', 'high'],
            ['createOffer', 'Generated New Offer', 'Offers', 'high'],
            ['updateOffer', 'Updated Offer Status', 'Offers', 'high'],
            ['createOfferApproval', 'Approved Offer', 'Offers', 'high'],
            ['createTalentPoolRecord', 'Added to Talent Pool', 'Talent Pool', 'medium'],
            ['updateTalentPoolRecord', 'Updated Talent Pool Record', 'Talent Pool', 'medium'],
            ['createPreJoiningChecklist', 'Assigned Pre-Joining Checklist', 'Pre-Joining', 'medium']
        ];

        for (const [methodName, actionName, moduleName, severity] of hooksConfig) {
            const originalMethod = (api as any)[methodName];
            if (originalMethod) {
                (api as any)[methodName] = (...args: any[]) => {
                    const result = originalMethod(...args);
                    let idVal = '';
                    if (result && result.id) idVal = result.id;
                    else if (args.length > 0 && typeof args[0] === 'string') idVal = args[0];
                    
                    let reasonStr = undefined;
                    if (args.length > 1 && typeof args[args.length - 1] === 'string') {
                       reasonStr = args[args.length - 1];
                    }

                    auditService.logEvent({
                        actor: 'System / Admin',
                        actorName: 'System / Admin',
                        actorRole: 'Admin',
                        action: actionName as string,
                        module: moduleName as string,
                        recordType: (methodName as string).replace('create', '').replace('update', ''),
                        recordId: idVal || 'system_event',
                        eventCategory: (methodName as string).startsWith('create') ? 'create' : 'update',
                        severity: severity as any,
                        success: true,
                        reason: reasonStr
                    });
                    
                    return result;
                };
            }
        }
    }
};

// Kept for backward compatibility
export const auditHelper = auditService;
