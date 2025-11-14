import { usePopup } from "../context/PopupContext";

interface Activity {
  date: string;
  action: string;
  _id: string;
}

interface InvoiceActivitiesPopupProps {
  activities?: Activity[];
}

export default function InvoiceActivitiesPopup({ activities = [] }: InvoiceActivitiesPopupProps) {
  const { currentPopup, closePopup } = usePopup();

  const formatActivityDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return {
        date: date.toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        }),
        time: date.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit' 
        })
      };
    } catch {
      return {
        date: dateString,
        time: 'N/A'
      };
    }
  };
  return (
    <>
    
      {currentPopup === "activities" && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/20 bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Invoice Activities</h2>
              <button onClick={() => closePopup()}>✕</button>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {activities.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  No activities found for this invoice.
                </div>
              ) : (
                activities.map((activity) => {
                  const formattedDate = formatActivityDate(activity.date);
                  return (
                    <div
                      key={activity._id}
                      className="flex justify-between border rounded p-3 shadow-sm"
                    >
                      <div className="flex flex-col">
                        <span className="text-gray-600 font-medium">
                          {activity.action || 'Activity'}
                        </span>
                        <span className="text-xs text-gray-400 mt-1">
                          ID: {activity._id}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-medium text-sm">
                          {formattedDate.date}
                        </span>
                        <br />
                        <span className="text-xs text-gray-500">
                          {formattedDate.time}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
