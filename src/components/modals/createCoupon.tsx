import React, { useState } from "react";
import { X } from "lucide-react";
import { RiCoupon2Line } from "react-icons/ri";
import { useApi } from "@/context/ContextApi";
import { toast } from "../ui/use-toast";

interface AddCouponModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormErrors {
  [key: string]: string;
}

// Form data type for API payload
interface CouponFormData {
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  maxDiscountAmount: string;
  minOrderAmount: string;
  usageLimit: string;
  perUserLimit: string;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  applicableFor:
    | "all"
    | "first_time_users"
    | "specific_users"
    | "specific_categories";
  terms: string;
}

const AddCouponModal: React.FC<AddCouponModalProps> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState<CouponFormData>({
    code: "",
    description: "",
    discountType: "percentage",
    discountValue: "",
    maxDiscountAmount: "",
    minOrderAmount: "0",
    usageLimit: "",
    perUserLimit: "1",
    validFrom: "",
    validUntil: "",
    isActive: true,
    applicableFor: "all",
    terms: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>("");
  const { createCoupon } = useApi();

  const handleInputChange = (
    field: keyof CouponFormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
    // Clear submit error when user makes changes
    if (submitError) {
      setSubmitError("");
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Required fields
    if (!formData.code.trim()) {
      newErrors.code = "Coupon code is required";
    } else if (formData.code.length < 3) {
      newErrors.code = "Coupon code must be at least 3 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    // Discount value validation
    const discountValue = parseFloat(formData.discountValue);
    if (!formData.discountValue || isNaN(discountValue) || discountValue <= 0) {
      newErrors.discountValue = "Discount value must be greater than 0";
    } else if (formData.discountType === "percentage" && discountValue > 100) {
      newErrors.discountValue = "Percentage discount cannot exceed 100%";
    }

    // Max discount amount (only for percentage discounts)
    if (formData.discountType === "percentage" && formData.maxDiscountAmount) {
      const maxDiscount = parseFloat(formData.maxDiscountAmount);
      if (isNaN(maxDiscount) || maxDiscount <= 0) {
        newErrors.maxDiscountAmount =
          "Max discount amount must be greater than 0";
      }
    }

    // Minimum order amount
    const minOrderAmount = parseFloat(formData.minOrderAmount);
    if (isNaN(minOrderAmount) || minOrderAmount < 0) {
      newErrors.minOrderAmount = "Minimum order amount must be 0 or greater";
    }

    // Usage limit
    if (formData.usageLimit) {
      const usageLimit = parseInt(formData.usageLimit);
      if (isNaN(usageLimit) || usageLimit < 1) {
        newErrors.usageLimit = "Usage limit must be at least 1";
      }
    }

    // Per user limit
    const perUserLimit = parseInt(formData.perUserLimit);
    if (isNaN(perUserLimit) || perUserLimit < 1) {
      newErrors.perUserLimit = "Per user limit must be at least 1";
    }

    // Date validation
    const now = new Date();
    const validFrom = new Date(formData.validFrom);
    const validUntil = new Date(formData.validUntil);

    if (!formData.validFrom) {
      newErrors.validFrom = "Valid from date is required";
    } else if (validFrom <= now) {
      newErrors.validFrom = "Valid from date must be in the future";
    }

    if (!formData.validUntil) {
      newErrors.validUntil = "Valid until date is required";
    } else if (validUntil <= validFrom) {
      newErrors.validUntil = "Valid until date must be after valid from date";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const prepareApiPayload = (formData: CouponFormData) => {
    // Convert form data to API-expected format
    let payload = {
      code: formData.code.toUpperCase().trim(),
      description: formData.description.trim(),
      discountType: formData.discountType,
      discountValue: parseFloat(formData.discountValue),
      minOrderAmount: parseFloat(formData.minOrderAmount),
      perUserLimit: parseInt(formData.perUserLimit),
      validFrom: new Date(formData.validFrom).toISOString(),
      validUntil: new Date(formData.validUntil).toISOString(),
      isActive: formData.isActive,
      applicableFor: formData.applicableFor,
      specificUsers: [],
      specificCategories: [],
      maxDiscountAmount: 0,
      usageLimit: 1000000,
    };

    // Add optional fields only if they have values
    if (formData.maxDiscountAmount && formData.discountType === "percentage") {
      payload.maxDiscountAmount = parseFloat(formData.maxDiscountAmount);
    }

    if (formData.usageLimit) {
      payload.usageLimit = parseInt(formData.usageLimit);
    }

    return payload;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const apiPayload = prepareApiPayload(formData);
      const response = await createCoupon(apiPayload);

      if (response.success) {
        resetForm();
        onClose();
        toast({
          title: "Success",
          description: "Coupon added successfully",
          variant: "success",
        });
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setSubmitError(response.message || "Failed to create coupon");
      }
    } catch (error: any) {
      console.error("Error creating coupon:", error);
      setSubmitError(error.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      code: "",
      description: "",
      discountType: "percentage",
      discountValue: "",
      maxDiscountAmount: "",
      minOrderAmount: "0",
      usageLimit: "",
      perUserLimit: "1",
      validFrom: "",
      validUntil: "",
      isActive: true,
      applicableFor: "all",
      terms: "",
    });
    setErrors({});
    setSubmitError("");
  };

  const handleClose = () => {
    if (!isSubmitting) {
      resetForm();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="rounded-lg bg-background shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <RiCoupon2Line className="w-5 h-5 text-foreground" />
              <h2 className="text-xl font-semibold text-foreground">
                Create New Coupon
              </h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="p-2 rounded-full transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5 text-foreground" />
            </button>
          </div>

          {/* Error Message */}
          {submitError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{submitError}</p>
            </div>
          )}

          {/* Form Fields */}
          <div className="space-y-4">
            {/* Coupon Code */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Coupon Code *
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) =>
                  handleInputChange("code", e.target.value.toUpperCase())
                }
                placeholder="e.g., SAVE20"
                className="w-full bg-background px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              {errors.code && (
                <p className="mt-1 text-sm text-red-600">{errors.code}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Description *
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) =>
                  handleInputChange("description", e.target.value)
                }
                placeholder="Brief description of the coupon"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.description}
                </p>
              )}
            </div>

            {/* Discount Type and Value */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Discount Type *
                </label>
                <select
                  value={formData.discountType}
                  onChange={(e) =>
                    handleInputChange(
                      "discountType",
                      e.target.value as "percentage" | "fixed"
                    )
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Discount Value *
                </label>
                <input
                  type="
                  onWheel={(e) => e.currentTarget.blur()} "
                  step="0.01"
                  min="0"
                  value={formData.discountValue}
                  onChange={(e) =>
                    handleInputChange("discountValue", e.target.value)
                  }
                  placeholder={
                    formData.discountType === "percentage"
                      ? "e.g., 20"
                      : "e.g., 10.00"
                  }
                  onWheel={(e) => e.currentTarget.blur()}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
                />
                {errors.discountValue && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.discountValue}
                  </p>
                )}
              </div>
            </div>

            {/* Max Discount Amount (only for percentage) */}
            {formData.discountType === "percentage" && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Maximum Discount Amount (Optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.maxDiscountAmount}
                  onChange={(e) =>
                    handleInputChange("maxDiscountAmount", e.target.value)
                  }
                  placeholder="e.g., 50.00"
                  onWheel={(e) => e.currentTarget.blur()}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
                />
                {errors.maxDiscountAmount && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.maxDiscountAmount}
                  </p>
                )}
              </div>
            )}

            {/* Order and Usage Limits */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Minimum Order Amount *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.minOrderAmount}
                  onChange={(e) =>
                    handleInputChange("minOrderAmount", e.target.value)
                  }
                  onWheel={(e) => e.currentTarget.blur()}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
                />
                {errors.minOrderAmount && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.minOrderAmount}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Total Usage Limit (Optional)
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.usageLimit}
                  onChange={(e) =>
                    handleInputChange("usageLimit", e.target.value)
                  }
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder="Leave empty for unlimited"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
                />
                {errors.usageLimit && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.usageLimit}
                  </p>
                )}
              </div>
            </div>

            {/* Per User Limit */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Per User Usage Limit *
              </label>
              <input
                type="number"
                min="1"
                value={formData.perUserLimit}
                onChange={(e) =>
                  handleInputChange("perUserLimit", e.target.value)
                }
                onWheel={(e) => e.currentTarget.blur()}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
              />
              {errors.perUserLimit && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.perUserLimit}
                </p>
              )}
            </div>

            {/* Validity Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Valid From *
                </label>
                <input
                  type="datetime-local"
                  value={formData.validFrom}
                  onChange={(e) =>
                    handleInputChange("validFrom", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
                />
                {errors.validFrom && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.validFrom}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Valid Until *
                </label>
                <input
                  type="datetime-local"
                  value={formData.validUntil}
                  onChange={(e) =>
                    handleInputChange("validUntil", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
                />
                {errors.validUntil && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.validUntil}
                  </p>
                )}
              </div>
            </div>

            {/* Applicable For */}
            {/* <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Applicable For
              </label>
              <select
                value={formData.applicableFor}
                onChange={(e) =>
                  handleInputChange(
                    "applicableFor",
                    e.target.value as CouponFormData["applicableFor"]
                  )
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
              >
                <option value="all">All Users</option>
                <option value="first_time_users">First Time Users Only</option>
                <option value="specific_users">Specific Users</option>
                <option value="specific_categories">Specific Categories</option>
              </select>
            </div> */}

            {/* Terms */}
            {/* <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Terms & Conditions (Optional)
              </label>
              <textarea
                value={formData.terms}
                onChange={(e) => handleInputChange("terms", e.target.value)}
                placeholder="Additional terms and conditions..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background focus:border-transparent"
              />
            </div> */}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-black bg-gray-100 border-black border-2 rounded-md transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={(e) => handleSubmit(e as any)}
              disabled={isSubmitting}
              className="px-4 py-2 bg-primary text-white rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating...
                </>
              ) : (
                "Create Coupon"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddCouponModal;
