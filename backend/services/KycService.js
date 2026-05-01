const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

class KycService {
    /**
     * Submit KYC details for a user
     */
    static async submitKyc(userId, idType, idNumber) {
        const user = await User.findById(userId);
        if (!user) throw new Error('User not found');

        user.kyc.idType = idType;
        user.kyc.idNumber = idNumber;
        user.kyc.status = 'PENDING';
        await user.save();

        await AuditLog.create({
            userId,
            action: 'KYC_SUBMITTED',
            details: { idType, idNumberMasked: '****' + idNumber.slice(-4) }
        });

        return user;
    }

    /**
     * Admin workflow to approve KYC
     */
    static async approveKyc(userId, adminId) {
        const user = await User.findById(userId);
        if (!user) throw new Error('User not found');

        user.kyc.status = 'APPROVED';
        user.kyc.verifiedAt = new Date();
        await user.save();

        await AuditLog.create({
            userId,
            action: 'KYC_APPROVED',
            details: { approvedBy: adminId }
        });

        return user;
    }

    /**
     * Admin workflow to reject KYC
     */
    static async rejectKyc(userId, adminId, reason) {
        const user = await User.findById(userId);
        if (!user) throw new Error('User not found');

        user.kyc.status = 'REJECTED';
        await user.save();

        await AuditLog.create({
            userId,
            action: 'KYC_REJECTED',
            details: { rejectedBy: adminId, reason }
        });

        return user;
    }
}

module.exports = KycService;
