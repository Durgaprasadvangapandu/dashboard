import React, { useState, useEffect, useCallback } from "react";
import { X, Calendar, Clock, Package, Scale, Ruler } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface AuthenticationPickupModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  type: "pickup" | "return";
  onSuccess: () => void;
}

interface PickupData {
  scheduledDate: string;
  pickupTime: string;
  packageWeight: number;
  packageDimensions: {
    length: number;
    breadth: number;
    height: number;
  };
  specialInstructions?: string;
}

const AuthenticationPickupModal: React.FC<AuthenticationPickupModalProps> = ({
  isOpen,
  onClose,
  orderId,
  type,
  onSuccess,
}) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<PickupData>({
    scheduledDate: "",
    pickupTime: "10:00-13:00",
    packageWeight: 0.5,
    packageDimensions: {
      length: 10,
      breadth: 10,
      height: 10,
    },
    specialInstructions: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [orderData, setOrderData] = useState<any>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);

  // Delhivery working hours time slots
  const timeSlots = [
    { value: "10:00-13:00", label: "10:00 AM - 1:00 PM" },
    { value: "13:00-16:00", label: "1:00 PM - 4:00 PM" },
    { value: "16:00-19:00", label: "4:00 PM - 7:00 PM" },
    { value: "10:00-16:00", label: "10:00 AM - 4:00 PM" },
    { value: "13:00-19:00", label: "1:00 PM - 7:00 PM" },
    { value: "10:00-19:00", label: "10:00 AM - 7:00 PM (Full Day)" },
  ];

  // Fetch order data when modal opens
  const fetchOrderData = useCallback(async () => {
    if (!orderId) return;

    setLoadingOrder(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast({
          title: "Error",
          description: "Authentication token not found",
          variant: "destructive",
        });
        return;
      }

      const API_BASE_URL =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://backend.cycleofsamsara.com/api";

      const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "auth-token": token,
        },
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setOrderData(data.data);
      } else {
        console.error("Failed to fetch order data");
      }
    } catch (error) {
      console.error("Error fetching order data:", error);
    } finally {
      setLoadingOrder(false);
    }
  }, [orderId, setLoadingOrder, setOrderData, toast]);

  // Reset form and fetch order data when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        scheduledDate: "",
        pickupTime: "10:00-13:00",
        packageWeight: 0.5,
        packageDimensions: {
          length: 10,
          breadth: 10,
          height: 10,
        },
        specialInstructions: "",
      });
      setErrors({});
      fetchOrderData();
    }
  }, [isOpen, orderId, fetchOrderData]);

  // Get minimum date (tomorrow, excluding Sundays for Delhivery)
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Skip Sunday if tomorrow is Sunday
    if (tomorrow.getDay() === 0) {
      tomorrow.setDate(tomorrow.getDate() + 1);
    }

    return tomorrow.toISOString().split("T")[0];
  };

  // Get maximum date (30 days from now)
  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    return maxDate.toISOString().split("T")[0];
  };

  // Validate if selected date is not a Sunday
  const isValidDate = (dateString: string) => {
    const selectedDate = new Date(dateString);
    return selectedDate.getDay() !== 0; // 0 is Sunday
  };

  // Calculate volumetric weight
  const calculateVolumetricWeight = () => {
    const { length, breadth, height } = formData.packageDimensions;
    return (length * breadth * height) / 5000; // Delhivery's volumetric divisor
  };

  // Get chargeable weight
  const getChargeableWeight = () => {
    const actualWeight = formData.packageWeight;
    const volumetricWeight = calculateVolumetricWeight();
    return Math.max(actualWeight, volumetricWeight);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Date validation
    if (!formData.scheduledDate) {
      newErrors.scheduledDate = "Please select a pickup date";
    } else if (!isValidDate(formData.scheduledDate)) {
      newErrors.scheduledDate = "We don't operate on Sundays";
    }

    // Weight validation
    if (formData.packageWeight <= 0) {
      newErrors.packageWeight = "Package weight must be greater than 0";
    } else if (formData.packageWeight > 10) {
      newErrors.packageWeight = "Maximum weight allowed is 10 kg";
    }

    // Dimension validation
    const { length, breadth, height } = formData.packageDimensions;
    if (length <= 0 || breadth <= 0 || height <= 0) {
      newErrors.packageDimensions = "All dimensions must be greater than 0";
    }

    const maxDimension = Math.max(length, breadth, height);
    if (maxDimension > 120) {
      newErrors.packageDimensions = "Maximum dimension allowed is 120 cm";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast({
          title: "Error",
          description: "Authentication token not found",
          variant: "destructive",
        });
        return;
      }

      const API_BASE_URL =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://backend.cycleofsamsara.com/api";
      const endpoint =
        type === "pickup"
          ? `/orders/admin/${orderId}/schedule-pickup`
          : `/orders/admin/${orderId}/schedule-return-pickup`;

      const requestBody = {
        scheduledDate: formData.scheduledDate,
        pickupTime: formData.pickupTime,
        packageWeight: formData.packageWeight,
        packageDimensions: formData.packageDimensions,
        specialInstructions: formData.specialInstructions,
      };

      console.log("Sending request to:", `${API_BASE_URL}${endpoint}`);
      console.log("Request body:", requestBody);

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "auth-token": token,
        },
        credentials: "include",
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Success",
          description: `${
            type === "pickup" ? "Pickup" : "Return pickup"
          } scheduled successfully`,
        });
        onSuccess();
        onClose();
      } else {
        toast({
          title: "Error",
          description:
            data.error ||
            `Failed to schedule ${
              type === "pickup" ? "pickup" : "return pickup"
            }`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error scheduling pickup:", error);
      toast({
        title: "Error",
        description: "Error scheduling pickup",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const handleDimensionChange = (dimension: string, value: number) => {
    setFormData((prev) => ({
      ...prev,
      packageDimensions: {
        ...prev.packageDimensions,
        [dimension]: value,
      },
    }));

    if (errors.packageDimensions) {
      setErrors((prev) => ({
        ...prev,
        packageDimensions: "",
      }));
    }
  };

  if (!isOpen) return null;

  const modalTitle =
    type === "pickup"
      ? "Schedule Pickup from Warehouse to Buyer"
      : "Schedule Return Pickup to Seller";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{modalTitle}</h2>
            <p className="text-sm text-gray-600 mt-1">
              Order ID: {orderId.slice(-8).toUpperCase()}
              {loadingOrder && " - Loading order details..."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isSubmitting}
          >
            <X size={24} />
          </button>
        </div>

        {/* Pickup and Delivery Addresses */}
        <div className="p-6 bg-gray-50 border-b border-gray-200">
          {type === "pickup" ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  Pickup From (Warehouse)
                </h3>
                <div className="text-sm text-gray-700">
                  <p className="font-medium">COS Office Warehouse</p>
                  <p>
                    Karnani Mansion, 25 A Park Street, 1st Floor, Room No - 137
                  </p>
                  <p>Globus Logisys Pvt Ltd, Kolkata - 700016</p>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Return Address
              </h3>
              <div className="text-sm text-gray-700">
                {loadingOrder ? (
                  <p>Loading seller address...</p>
                ) : orderData?.seller?.location ? (
                  <>
                    <p className="font-medium">{orderData.seller.name}</p>
                    <p>Seller address will be fetched from seller details</p>
                  </>
                ) : (
                  <p>Seller address not available</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 space-y-6">
          {/* Date and Time Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <Calendar size={16} className="mr-2" />
                Pickup Date
              </label>
              <input
                type="date"
                value={formData.scheduledDate}
                onChange={(e) =>
                  handleInputChange("scheduledDate", e.target.value)
                }
                min={getMinDate()}
                max={getMaxDate()}
                className={`w-full px-4 py-3 border rounded-lg ${
                  errors.scheduledDate ? "border-red-500" : "border-gray-300"
                }`}
                disabled={isSubmitting}
                required
              />
              {errors.scheduledDate && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.scheduledDate}
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                * We don&apos;t operate on Sundays.
              </p>
            </div>

            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <Clock size={16} className="mr-2" />
                Pickup Time
              </label>
              <select
                value={formData.pickupTime}
                onChange={(e) =>
                  handleInputChange("pickupTime", e.target.value)
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                disabled={isSubmitting}
                required
              >
                {timeSlots.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Package Weight */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Scale size={16} className="mr-2" />
              Package Weight (kg)
            </label>
            <input
              type="number"
              value={formData.packageWeight}
              onChange={(e) =>
                handleInputChange(
                  "packageWeight",
                  parseFloat(e.target.value) || 0
                )
              }
              min="0.1"
              max="10"
              step="0.1"
              className={`w-full px-4 py-3 border rounded-lg ${
                errors.packageWeight ? "border-red-500" : "border-gray-300"
              }`}
              disabled={isSubmitting}
              required
            />
            {errors.packageWeight && (
              <p className="text-red-500 text-xs mt-1">
                {errors.packageWeight}
              </p>
            )}
            <p className="text-xs text-gray-500 mt-1">Maximum weight: 10 kg</p>
          </div>

          {/* Package Dimensions */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Ruler size={16} className="mr-2" />
              Package Dimensions (cm)
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-gray-600 mb-1 block">
                  Length
                </label>
                <input
                  type="number"
                  value={formData.packageDimensions.length}
                  onChange={(e) =>
                    handleDimensionChange(
                      "length",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  min="1"
                  max="120"
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  disabled={isSubmitting}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">
                  Breadth
                </label>
                <input
                  type="number"
                  value={formData.packageDimensions.breadth}
                  onChange={(e) =>
                    handleDimensionChange(
                      "breadth",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  min="1"
                  max="120"
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  disabled={isSubmitting}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">
                  Height
                </label>
                <input
                  type="number"
                  value={formData.packageDimensions.height}
                  onChange={(e) =>
                    handleDimensionChange(
                      "height",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  min="1"
                  max="120"
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>
            {errors.packageDimensions && (
              <p className="text-red-500 text-xs mt-1">
                {errors.packageDimensions}
              </p>
            )}
            <div className="mt-2 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-700">
                <strong>Volumetric Weight:</strong>{" "}
                {calculateVolumetricWeight().toFixed(2)} kg
              </p>
              <p className="text-xs text-blue-700">
                <strong>Chargeable Weight:</strong>{" "}
                {getChargeableWeight().toFixed(2)} kg
              </p>
              <p className="text-xs text-blue-700 mt-1">
                * Chargeable weight = max(actual weight, volumetric weight)
              </p>
            </div>
          </div>

          {/* Special Instructions */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Package size={16} className="mr-2" />
              Special Instructions (Optional)
            </label>
            <textarea
              value={formData.specialInstructions}
              onChange={(e) =>
                handleInputChange("specialInstructions", e.target.value)
              }
              placeholder="Any special handling instructions for the pickup..."
              rows={3}
              maxLength={500}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none"
              disabled={isSubmitting}
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.specialInstructions?.length || 0}/500 characters
            </p>
          </div>

          {/* Important Notes */}
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-medium text-yellow-800 mb-2">
              Important Notes:
            </h4>
            <ul className="text-xs text-yellow-700 space-y-1">
              <li>• Pickup will be attempted within the selected time slot</li>
              <li>
                • Please ensure someone is available at the pickup location
              </li>
              <li>• Package should be properly packed and labeled</li>
              <li>• We operates Monday to Saturday (no Sunday pickups)</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col md:flex-row justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Scheduling...
                </span>
              ) : (
                `Schedule ${type === "pickup" ? "Pickup" : "Return"}`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthenticationPickupModal;
