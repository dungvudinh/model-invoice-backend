const mongoose = require('mongoose');
const { STATUSES } = require('../utils/pricing');

const modelSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Thiếu tên model'], trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'PriceList', required: [true, 'Thiếu loại model'] },
    status: { type: String, enum: STATUSES, required: [true, 'Thiếu trạng thái'] },
    // Fields used by the payment-management frontend.
    milestone: { type: Number, min: 0, default: 0 },
    colorCount: { type: Number, min: 0, default: 0 },
    deadline: { type: String, enum: ['OK', 'Miss'], default: 'OK' },
    staff: { type: String, trim: true, default: 'Chưa phân công' },
    // Có áp dụng Bonus hay không; số tiền Bonus lấy từ bảng giá theo loại
    hasBonus: { type: Boolean, default: false },
    // Tình trạng thanh toán: khách hàng đã trả công ty chưa, công ty đã trả freelancer chưa
    payment: {
      customerPaid: { type: Boolean, default: false },
      freelancerPaid: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

// Deadline is the source of truth for bonus eligibility.
modelSchema.pre('validate', function syncHasBonusWithDeadline() {
  this.hasBonus = (this.deadline || 'OK') === 'OK';
});

// Tên model không được trùng (không phân biệt hoa/thường)
modelSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
modelSchema.index({ category: 1, status: 1 });

module.exports = mongoose.model('Model', modelSchema);
