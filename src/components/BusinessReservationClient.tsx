import { useState, useRef, useEffect } from "react";
import ContactSupportForm from "./ContactSupportForm";
import BtbLogo from "./Logo";
import type { InvoiceFormData } from "../types/invoice";
import apiService from "../services/api";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

// Removed unused local detailed room type; we rely on InvoiceFormData.table

const BusinessReservationClient: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"details" | "contact">("details");
  const [showAllRooms, setShowAllRooms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error] = useState<string | null>(null);
  const [showSupportForm, setShowSupportForm] = useState(false);
  const contactFormRef = useRef<HTMLDivElement>(null);
  const { id } = useParams();
  const navigate = useNavigate();


  const [reservation, setReservation] = useState<InvoiceFormData>({
    invoiceNumber: "BRC-2025-001",
    invoiceTo: "BTB International",
    customer: "Alice Smith",
    company: "Acme Corp",
    address: "123 Business Rd, Suite 400, Business City, BC 12345",
    phone: ["+1 (555) 987-6543"],
    email: ["alice.smith@example.com"],
    hotelName: "Grand Hyatt Downtown",
    hotelAddress: "123 Main St, Cityville, CA 90210",
    hotelPhone: "+1 (555) 123-4567",
    checkInDate: "2025-10-10",
    checkOutDate: "2025-10-15",
    modificationDate: "2025-09-01",
    remainingBalanceDue: "2025-09-30",
    taxInPercent: 8.5,
    totalRooms: 2,
    totalNights: 5,
    collectedAmount: 500.0,
    refundAmount: 0,
    penaltyFees: 0,
    penaltyFeesName: "",
    currency: "USD",
    referenceNumber: "REF-XYZ-789",
    attrition: "Standard",
    cancellation: "24 hours prior",
    cutOffDate: "2025-09-20",
    hotelCheckOut: "11:00 AM",
    hotelCheckIn: "03:00 PM",
    creditCard: "**** **** **** 1234",
    paymentType: "deposit",
    depositAmount: 100.0,
    depositDate: "2025-09-15",
    table: [
      {
        customer: "Alice Smith",
        roomType: "Deluxe King",
        bedType: "King",
        smoking: "Non-smoking",
        breakfast: true,
        extras: "",
        nights: 5,
        average: 250.0,
        checkInDate: "2025-10-10",
        checkOutDate: "2025-10-15",
      },
      {
        customer: "Bob Johnson",
        roomType: "Standard Double",
        bedType: "Queen",
        smoking: "Non-smoking",
        breakfast: false,
        extras: "",
        nights: 5,
        average: 180.0,
        checkInDate: "2025-10-10",
        checkOutDate: "2025-10-15",
      },
    ],
  });
  useEffect(() => {
    const loadInvoice = async () => {
      if (!id) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);

        if (!apiService.isAuthenticated()) {
          navigate("/");
          return;
        }
        const response = (await apiService.getInvoice(id)).data;
        const apiData: InvoiceFormData = {
          invoiceNumber: response?.invoiceNumber,
          invoiceTo: response?.invoiceTo ?? "",
          customer: response?.customer ?? "",
          company: response?.company ?? "",
          address: response?.address ?? "",
          phone: Array.isArray(response?.phone) ? response.phone : response?.phone ? [response.phone] : [],
          email: Array.isArray(response?.email) ? response.email : response?.email ? [response.email] : [],
          hotelName: response?.hotelName ?? "",
          hotelAddress: response?.hotelAddress ?? "",
          hotelPhone: response?.hotelPhone ?? "",
          checkInDate: response?.checkInDate ?? "",
          checkOutDate: response?.checkOutDate ?? "",
          modificationDate: response?.modificationDate ?? "",
          remainingBalanceDue: response?.remainingBalanceDue ?? "",
          taxInPercent: typeof response?.taxInPrecent === "number" ? response.taxInPrecent : Number(response?.taxInPrecent) || 0,
          totalRooms: typeof response?.totalRooms === "number" ? response.totalRooms : Number(response?.totalRooms) || 0,
          totalNights: typeof response?.totalNights === "number" ? response.totalNights : Number(response?.totalNights) || 0,
          collectedAmount: typeof response?.collectedAmount === "number" ? response.collectedAmount : Number(response?.collectedAmount) || 0,
          refundAmount: typeof response?.refundAmount === "number" ? response.refundAmount : Number(response?.refundAmount) || 0,
          penaltyFees: typeof response?.penaltyFees === "number" ? response.penaltyFees : Number(response?.penaltyFees) || 0,
          penaltyFeesName: response?.penaltyFeesName ?? "",
          currency: response?.currency ?? "USD",
          referenceNumber: response?.referenceNumber ?? "",
          attrition: response?.attrition ?? "",
          cancellation: response?.cancellation ?? "",
          cutOffDate: response?.cutOffDate ?? "",
          hotelCheckOut: response?.hotelCheckOut ?? "",
          hotelCheckIn: response?.hotelCheckIn ?? "",
          creditCard: response?.creditCard ?? "",
          paymentType: response?.paymentType || "fullPay",
          depositAmount: response?.depositAmount || 0,
          depositDate: response?.depositDate || "",
          table: Array.isArray(response?.table) ? response.table : [],
          paymentMethod: response?.paymentMethod ?? "",
          notes: response?.notes ? String(response.notes) : "",
        };
        setReservation(apiData);
      }
      catch (err) {
        console.error("Error loading invoice:", err);
        toast.error(err instanceof Error ? err.message : "Failed to load invoice");

        if (err instanceof Error && err.message.includes("401")) {
          apiService.clearToken();
          navigate("/");
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadInvoice();
  }, [id, navigate]);
  useEffect(() => {
    if (reservation?.invoiceNumber) {
      sessionStorage.setItem("invoiceNumber", reservation.invoiceNumber);
    }
    
    if (reservation?.email && Array.isArray(reservation.email)) {
      sessionStorage.setItem("reservationEmails", JSON.stringify(reservation.email));
    }
  }, [reservation?.invoiceNumber, reservation?.email]);

  const scrollToContact = () => {
    setActiveTab("contact");
    setShowSupportForm(true);
    setTimeout(() => {
      contactFormRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleTabChange = (tab: "details" | "contact") => {
    setActiveTab(tab);
    if (tab === "contact") {
      setShowSupportForm(true);
    }
  };

  const addToGoogleCalendar = (reservation: InvoiceFormData) => {
    const formatDate = (dateString: string) => {
      const date = new Date(dateString || "");
      return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    };

    const startDate = formatDate(reservation.checkInDate ?? "");
    const endDate = formatDate(reservation.checkOutDate ?? "");

    const eventDetails =
      `Check-in: ${reservation.checkInDate}\n` +
      `Check-out: ${reservation.checkOutDate}\n` +
      `Hotel: ${reservation.hotelName}\n` +
      `Address: ${reservation.hotelAddress}\n` +
      `Phone: ${reservation.hotelPhone}\n` +
      `Confirmation #: ${reservation.invoiceNumber}`;

    const baseUrl = "https://calendar.google.com/calendar/render";
    const params = new URLSearchParams();
    params.set("action", "TEMPLATE");
    params.set("text", `Reservation at ${reservation.hotelName ?? ""}`);
    params.set("dates", `${startDate}/${endDate}`);
    params.set("details", eventDetails);
    params.set("location", reservation.hotelAddress ?? "");

    window.open(`${baseUrl}?${params.toString()}`, "_blank");
  };


  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#f9fafc] to-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#221f60] mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">
            Loading your reservation details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#f9fafc] to-white">
        <div className="text-center p-6 max-w-md mx-auto bg-white rounded-lg shadow-md">
          <div className="text-red-500 mb-4">
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Error Loading Reservation
          </h2>
          <p className="text-gray-600 mb-6">
            Unable to load reservation details. Please try again later.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => { }}
              className="px-4 py-2 bg-[#2d2b8c] text-white rounded-md hover:bg-[#1a1940] transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={() => { }}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const calculateTotalAmount = () => {
    const table = reservation.table ?? [];
    return table.reduce((total, room) => {
      return total + (room.average ?? 0) * (room.nights ?? 0);
    }, 0);
  };

  const calculateRoomFinalPrice = (room: { average?: number; nights: number }) => {
    const basePrice = (room.average || 0) * room.nights;
    const priceAfterTax = basePrice * (1 + ((reservation.taxInPercent || 0) / 100))
    const penaltyPerRoom = (reservation.penaltyFees || 0) / (reservation.table?.length || 1);
    const refundPerRoom = (reservation.refundAmount || 0) / (reservation.table?.length || 1);
    const finalPrice = priceAfterTax - penaltyPerRoom - refundPerRoom;
    return Math.max(0, finalPrice); // لا يسمح بالسعر السلبي
  };

  const totalAmount = calculateTotalAmount();
  const taxAmount = totalAmount * ((reservation.taxInPercent ?? 0) / 100);
  const normalizedPenaltyFees = (reservation.penaltyFees ?? 0);
  const grandTotal = totalAmount + taxAmount + normalizedPenaltyFees;

  return (
    <div className="min-h-screen bg-[#f4f7f6] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-gradient-to-r from-[#221f60] to-[#3a3a8f] p-6 sm:p-8 text-white text-center rounded-t-xl">
            <BtbLogo className="h-12 w-auto mx-auto" />
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Business Reservation Confirmed!
          </h1>
          <p className="text-lg sm:text-xl font-medium">
            Your Corporate Travel Details
          </p>
        </div>

        <div className="bg-white rounded-b-xl shadow-lg overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => handleTabChange("details")}
                className={`flex-1 py-4 px-1 text-center border-b-2 font-medium text-sm transition-colors duration-200 ${activeTab === "details"
                    ? "border-[#f37e24] text-[#221f60]"
                    : "border-transparent text-gray-500 hover:text-[#221f60] hover:border-gray-300"
                  }`}
              >
                <span className="flex items-center justify-center">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  Reservation Details
                </span>
              </button>
              <button
                onClick={() => handleTabChange("contact")}
                className={`flex-1 py-4 px-1 text-center border-b-2 font-medium text-sm transition-colors duration-200 ${activeTab === "contact"
                    ? "border-[#f37e24] text-[#221f60]"
                    : "border-transparent text-gray-500 hover:text-[#221f60] hover:border-gray-300"
                  }`}
              >
                <span className="flex items-center justify-center">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2z"
                    />
                  </svg>
                  Contact Support
                </span>
              </button>
            </nav>
          </div>

          <div className="p-6 md:p-8">
            {activeTab === "details" ? (
                <div className="space-y-8 max-w-6xl mx-auto">
                <div className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Reservation Overview
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        Reference Number
                      </h3>
                      <p className="font-medium text-lg text-blue-600">
                        #{reservation.invoiceNumber || reservation.referenceNumber || '#CORP20250630XYZ'}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        Check-in
                      </h3>
                      <p className="font-medium">
                        {new Date(reservation.checkInDate ?? "").toLocaleDateString(
                          "en-US",
                          {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        Check-out
                      </h3>
                      <p className="font-medium">
                        {new Date(reservation.checkOutDate ?? "").toLocaleDateString(
                          "en-US",
                          {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        Total Stay
                      </h3>
                      <p className="font-medium">
                        {reservation.totalNights}{" "}
                        {reservation.totalNights === 1 ? "Night" : "Nights"}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    Primary Traveler
                  </h2>
                  <div className="bg-white border border-gray-100 rounded-xl p-8 shadow-sm">
                    <div className="space-y-8">
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">
                          Primary Traveler
                        </h3>
                        <p className="font-medium text-lg">{reservation.customer || 'John Doe'}</p>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">
                          Company Name
                        </h3>
                        <p className="font-medium text-lg">{reservation.company || 'Acme Corporation'}</p>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">
                          Company Address
                        </h3>
                        <p className="font-medium">{reservation.address || '456 Business Blvd, Suite 100, Metropolis, CA 90210'}</p>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">
                          Customer Contact Information
                        </h3>
                        <div className="space-y-2">
                          <div>
                            <strong className="text-gray-700">Email:</strong>
                            <a href={`mailto:${(reservation.email ?? ['johndoe@acmecorp.com'])[0]}`} className="text-blue-600 ml-2 hover:underline">
                              {(reservation.email ?? ['johndoe@acmecorp.com'])[0]}
                            </a>
                          </div>
                          <div>
                            <strong className="text-gray-700">Phone:</strong>
                            <a href={`tel:${(reservation.phone ?? ['(555) 987-6543'])[0]}`} className="text-blue-600 ml-2 hover:underline">
                              {(reservation.phone ?? ['(555) 987-6543'])[0]}
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    Hotel Information
                  </h2>
                  <div className="bg-white border border-gray-100 rounded-xl p-8 shadow-sm">
                    <div className="space-y-8">
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">
                          Hotel Name
                        </h3>
                        <p className="font-medium text-lg">{reservation.hotelName || 'The Grand Business Hotel'}</p>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">
                          Hotel Address
                        </h3>
                        <div className="space-y-2">
                          <p className="font-medium">{reservation.hotelAddress || '123 Main Street, Anytown, State, Zip Code'}</p>
                          <div className="flex items-center">
                            <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                            </svg>
                            <a href="#" className="text-blue-600 hover:underline">Get Directions</a>
                           </div>
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">
                          Hotel Phone Number
                        </h3>
                        <a href={`tel:${reservation.hotelPhone || '(555) 111-2222'}`} className="font-medium text-lg text-blue-600 hover:underline">
                          {reservation.hotelPhone || '(555) 111-2222'}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-[#221f60] mb-4">
                  Additional Details
                  </h2>
                  <div className="bg-white border border-gray-100 rounded-xl p-8 shadow-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">
                      Modification Date
                    </h3>
                    <p className="font-medium">
                    {new Date(reservation.modificationDate ?? "").toLocaleDateString(
                      "en-US",
                      { year: "numeric", month: "short", day: "numeric" }
                      )}
                    </p>
                    </div>
                    <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">
                      Remaining Balance Due
                    </h3>
                    <p className="font-medium">
                      {new Date(reservation.remainingBalanceDue ?? "").toLocaleDateString(
                      "en-US",
                      { year: "numeric", month: "short", day: "numeric" }
                      )}
                    </p>
                    </div>
                    <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">
                      Total Rooms
                    </h3>
                    <p className="font-medium">{reservation.totalRooms}</p>
                    </div>
                    <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">
                      Collected Amount
                    </h3>
                    <p className="font-medium">
                      {reservation.currency}
                      {(reservation.collectedAmount ?? 0).toFixed(2)}
                    </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-1">
                        Payment Type
                      </h3>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <div className={`w-4 h-4 rounded-full border-2 mr-2 flex items-center justify-center ${
                            reservation.paymentType === "fullPay" 
                              ? "border-indigo-600 bg-indigo-50" 
                              : "border-gray-300"
                          }`}>
                            {reservation.paymentType === "fullPay" && (
                              <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                            )}
                          </div>
                          <span className={`text-sm font-medium ${
                            reservation.paymentType === "fullPay" 
                              ? "text-indigo-700" 
                              : "text-gray-700"
                          }`}>
                            Full Pay
                          </span>
                        </div>
                        <div className="flex items-center">
                          <div className={`w-4 h-4 rounded-full border-2 mr-2 flex items-center justify-center ${
                            reservation.paymentType === "deposit" 
                              ? "border-indigo-600 bg-indigo-50" 
                              : "border-gray-300"
                          }`}>
                            {reservation.paymentType === "deposit" && (
                              <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                            )}
                          </div>
                          <span className={`text-sm font-medium ${
                            reservation.paymentType === "deposit" 
                              ? "text-indigo-700" 
                              : "text-gray-700"
                          }`}>
                            Deposit
                          </span>
                        </div>
                      </div>
                    </div>
                    {reservation.paymentType === "deposit" && (
                      <>
                        <div>
                          <h3 className="text-sm font-medium text-gray-500 mb-1">
                            Deposit Amount
                          </h3>
                          <p className="font-medium">
                            {reservation.currency}
                            {reservation.depositAmount?.toFixed(2) || "0.00"}
                          </p>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-500 mb-1">
                            Deposit Date
                          </h3>
                          <p className="font-medium">
                            {reservation.depositDate ? new Date(reservation.depositDate).toLocaleDateString() : "Not set"}
                          </p>
                        </div>
                      </>
                    )}
                  {Boolean(reservation.cutOffDate) && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-1">
                      Cut Off Date
                      </h3>
                      <p className="font-medium">
                      {new Date(reservation.cutOffDate ?? "").toLocaleDateString(
                        "en-US",
                        { year: "numeric", month: "short", day: "numeric" }
                      )}
                      </p>
                    </div>
                    )}
                  </div>
                  </div>
                </div>

                <div>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
                  <h2 className="text-2xl font-bold text-[#221f60]">
                    Room Details ({(reservation.table ?? []).length} Rooms)
                  </h2>
                  {(reservation.table ?? []).length > 1 && (
                    <button
                    onClick={() => setShowAllRooms(!showAllRooms)}
                    className="text-sm font-medium text-[#f37e24] hover:text-[#e06a11] flex items-center"
                    >
                    {showAllRooms ? (
                      <>
                      <span>Show Less</span>
                      <svg
                        className="w-4 h-4 ml-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5 15l7-7 7 7"
                        />
                      </svg>
                      </>
                    ) : (
                      <>
                      <span>Show All Rooms</span>
                      <svg
                        className="w-4 h-4 ml-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                        />
                      </svg>
                      </>
                    )}
                    </button>
                  )}
                  </div>

                  <div className="space-y-4">
                  {(reservation.table ?? [])
                    .slice(0, showAllRooms ? (reservation.table ?? []).length : 3)
                    .map((room, index) => (
                    <div
                      key={index}
                      className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm"
                    >
                      <div className="p-6 md:p-8">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                        <div className="mb-4 md:mb-0">
                        <h3 className="text-lg font-bold text-[#221f60]">
                          Room {index + 1}: {room.roomType} Room
                        </h3>
                        <p className="text-gray-600">
                          {room.bedType} Bed • {room.smoking}
                        </p>
                        </div>
                        <div className="text-right">
                        <p className="text-lg font-bold text-[#f37e24]">
                          {reservation.currency}
                          {calculateRoomFinalPrice(room).toFixed(2)}{" "}
                          <span className="text-sm font-normal text-gray-500">
                          السعر بعد الخصم
                          </span>
                        </p>
                        <p className="text-sm text-gray-500 mb-2">
                          {reservation.currency}
                          {((room.average || 0) * room.nights * (1 + ((reservation.taxInPercent || 0) / 100))).toFixed(2)}{" "}
                          السعر بعد الضرائب
                        </p>
                        <p className="text-sm text-gray-500">
                          {room.nights}{" "}
                          {room.nights === 1 ? "Night" : "Nights"} × {reservation.currency}
                          {room.average || 0}/night (+{(reservation.taxInPercent || 0)}% tax)
                        </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 mb-1">
                          Guest Name
                          </h4>
                          <p className="font-medium">{room.customer}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 mb-1">
                          Check-in Date
                          </h4>
                          <p className="font-medium">
                          {new Date(room.checkInDate ?? "").toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 mb-1">
                          Check-out Date
                          </h4>
                          <p className="font-medium">
                          {new Date(room.checkOutDate ?? "").toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 mb-1">
                          Price After Tax
                          </h4>
                          <p className="font-medium text-[#f37e24]">
                            {reservation.currency}
                            {(((room.average || 0) * room.nights) * (1 + ((reservation.taxInPercent || 0) / 100))).toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-400">
                            {reservation.taxInPercent || 0}% tax included
                          </p>
                        </div>
                        {room.hotelConfirmationNumber && (
                          <div>
                            <h4 className="text-sm font-medium text-gray-500 mb-1">
                            Hotel Confirmation Number
                            </h4>
                            <p className="font-medium">
                            {room.hotelConfirmationNumber}
                            </p>
                          </div>
                        )}
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 mb-1">
                          Extras
                          </h4>
                          <p className="font-medium">
                          {room.breakfast ? "Breakfast Included • " : ""}
                          {room.extras || "No extras"}
                          </p>
                        </div>
                        </div>
                      </div>
                      </div>
                    </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-8">
                  <h2 className="text-2xl font-bold text-[#221f60] mb-6">
                  Price Summary
                  </h2>

                  <div className="space-y-6">
                  {(reservation.table ?? []).map((room, index) => (
                    <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4"
                    >
                    <>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3">
                      <div className="mb-2 sm:mb-0">
                        <p className="font-medium">
                        Room {index + 1}: {room.roomType}
                        </p>
                        <p className="text-sm text-gray-500">
                        {room.nights} {room.nights === 1 ? "Night" : "Nights"} ×{" "}
                        {reservation.currency}
                        {room.average || 0}/night
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">الأصل:</p>
                        <p className="font-medium">
                          {reservation.currency}
                          {((room.average || 0) * room.nights).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                      <div className="mb-2 sm:mb-0">
                        <p className="text-sm text-gray-500">
                          Guest: {room.customer}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">السعر بعد الضرائب ({(reservation.taxInPercent || 0)}%):</p>
                        <p className="font-medium text-gray-600 mb-1">
                          {reservation.currency}
                          {(((room.average || 0) * room.nights) * (1 + ((reservation.taxInPercent || 0) / 100))).toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-500">السعر النهائي بعد الخصم:</p>
                        <p className="font-bold text-[#f37e24] text-lg">
                          {reservation.currency}
                          {calculateRoomFinalPrice(room).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    </>
                    </div>
                  ))}

                  <div className="border-t border-gray-300 my-4"></div>

                  <div className="flex justify-between items-center">
                    <p className="font-medium">Subtotal</p>
                    <p className="font-medium">
                    {reservation.currency}
                    {totalAmount.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex justify-between items-center">
                    <p className="font-medium">Tax ({reservation.taxInPercent}%)</p>
                    <p className="font-medium">
                    {reservation.currency}
                    {taxAmount.toFixed(2)}
                    </p>
                  </div>

                  {(reservation.penaltyFees ?? 0) > 0 && (
                    <div className="flex justify-between items-center">
                    <p className="font-medium">{reservation.penaltyFeesName}</p>
                    <p className="font-medium">
                      {reservation.currency}
                      {(reservation.penaltyFees ?? 0).toFixed(2)}
                    </p>
                    </div>
                  )}

                  <div className="border-t-2 border-gray-400 my-4"></div>

                  <div className="flex justify-between items-center">
                    <p className="text-lg font-bold">Total Amount</p>
                    <p className="text-2xl font-bold text-[#f37e24]">
                    {reservation.currency}
                    {grandTotal.toFixed(2)}
                    </p>
                  </div>

                  {(reservation.refundAmount ?? 0) > 0 ? (
                    <div className="bg-green-50 p-4 rounded-lg mt-4 border border-green-100">
                    <div className="flex justify-between items-center">
                      <div>
                      <p className="text-sm font-medium text-green-800">
                        Refund Amount
                      </p>
                      <p className="text-xl font-bold text-green-900">
                        {reservation.currency}
                        {reservation.refundAmount?.toFixed(2)}
                      </p>
                      </div>
                    </div>
                    </div>
                  ) : null}

                  {(reservation.collectedAmount ?? 0) > 0 ? (
                    <div className="bg-blue-50 p-4 rounded-lg mt-4 border border-blue-100">
                    <div className="flex justify-between items-center">
                      <div>
                      <p className="text-sm font-medium text-blue-800">
                        Amount Collected
                      </p>
                      <p className="text-xl font-bold text-blue-900">
                        {reservation.currency}
                        {reservation.collectedAmount?.toFixed(2)}
                      </p>
                      </div>
                    </div>
                    </div>
                  ) : null}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                  </div>
                </div>
            ) : (
              <div ref={contactFormRef}>
                {showSupportForm && <ContactSupportForm />}
              </div>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-8 text-center border-t border-gray-200">
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => addToGoogleCalendar(reservation)}
              className="bg-[#221f60] hover:bg-[#3a3a8f] text-white py-3 px-6 rounded-lg font-semibold text-lg hover:shadow-lg transition-all duration-300 flex items-center justify-center"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Add to Calendar
            </button>
            <button
              onClick={() => window.print()}
              className="bg-white border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold text-lg hover:bg-gray-50 hover:shadow-lg transition-all duration-300 flex items-center justify-center"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 17h2a2 2 0 012 2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 012 2h2m2-4h6a2 2 0 012-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 012 2m8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                />
              </svg>
              Print Confirmation
            </button>
          </div>
          <p className="mt-6 text-gray-600 text-sm">
            A detailed confirmation has been sent to your registered email
            address.
          </p>
        </div>

        <div className="bg-gray-100 p-4 text-center text-gray-500 text-sm">
          <p>
            &copy; {new Date().getFullYear()} BTB International. All rights
            reserved.
          </p>
        </div>
      </div>

      <button
        onClick={scrollToContact}
        className="fixed bottom-8 right-8 bg-[#f37e24] hover:bg-[#e06a11] text-white rounded-full p-4 shadow-lg flex items-center justify-center transition-all duration-200 z-50"
        aria-label="Need help? Contact support"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v7a2 2 0 01-2 2h-5l-5 5v-5z"
          />
        </svg>
        <span className="ml-2 font-medium hidden sm:inline">Need Support?</span>
      </button>
    </div>
  );
};

export default BusinessReservationClient;
