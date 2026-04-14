Improve my existing attendance system and fix the QR code attendance feature so that it is fully functional and reliable.

Context:

* I already have an attendance system.
* The QR code feature for Time In and Time Out is currently not working.
* I will use a Kiosk Mode / QR Scanning Station for all workers.
* Each worker has a unique QR code and a unique employee ID number.

Main goal:
Make the QR code scanning fully functional and ensure that each scan correctly records Time In or Time Out based on system logic and kiosk mode.

Core Requirement (VERY IMPORTANT):

* Each worker must have a UNIQUE QR code linked to their unique employee ID.
* When scanned, the QR code must correctly identify the worker and trigger attendance recording.
* Ensure the QR system is fully working for both Time In and Time Out without failure.

1. Kiosk Mode / QR Scanning Station

* Create a dedicated kiosk interface for scanning QR codes.
* This will be used by all workers in a shared station.
* Display:

  * Current date and time (real-time)
  * Scanner area (camera or input)
  * Status/result messages
* After each scan, auto-reset the screen for the next user.

2. Time In / Time Out Selection

* Add selectable options on the kiosk:

  * Time In
  * Time Out
  * Auto Detect Mode
* Behavior:

  * Time In mode → scan records Time In only
  * Time Out mode → scan records Time Out only
  * Auto Detect:

    * No record yet → Time In
    * Has Time In only → Time Out
    * Has both → reject

3. Lock Scan Mode (Admin Option)

* Add a setting:

  * “Lock Scan Mode”
* If enabled:

  * Kiosk is fixed to one mode (Time In or Time Out)
* If disabled:

  * User/operator can switch modes on screen

4. QR Code Processing (CRITICAL)

* Each QR code must contain:

  * Employee ID or secure unique token
* On scan:

  * Decode QR
  * Validate employee exists
  * Match to employee ID
* Use server-side validation and timestamp
* Reject:

  * Invalid QR codes
  * Unknown users
  * Tampered data
* Ensure scanning works consistently for both Time In and Time Out actions

5. Attendance Rules

* Only allow:

  * 1 Time In per employee per day
  * 1 Time Out per employee per day
* Prevent:

  * Duplicate Time In
  * Duplicate Time Out
* Enforce 1 attendance record per employee per day

6. Time Logic

* Admin can configure:

  * Work start time
  * Work end time
  * Grace period (minutes)
* Rules:

  * Within grace → On Time
  * Beyond grace → Late
  * No Time In within first half of work schedule → mark as ABSENT
* Do NOT include GPS or location validation

7. Data Storage
   Store:

* Employee ID
* Date
* Time In
* Time Out
* Status (On Time, Late, Absent)
* Remarks

8. Admin Controls

* Set schedule (start/end)
* Set grace period
* Set kiosk mode (Time In / Time Out / Auto / Locked)
* View logs
* Edit attendance if needed

9. Kiosk UI Improvements

* Full-screen clean interface
* Large buttons for:

  * Time In
  * Time Out
  * Auto Detect
* Highlight selected mode
* Show success/error messages clearly
* Add sound or visual feedback after scan
* Auto-clear after a few seconds
* Optional: show recent scans list

10. Error Handling
    Display clear messages:

* “Time In successful”
* “Time Out successful”
* “Already timed in today”
* “Already timed out today”
* “Cannot Time Out without Time In”
* “Marked absent (missed time-in window)”
* “Invalid QR code”
* “Employee not found”

11. Technical Requirements

* Use server time (not client time)
* Backend must validate all rules (not frontend only)
* Prevent bypassing via direct API calls
* Ensure QR scanning endpoint works reliably

12. Output Required

* Fix and improve QR attendance logic
* Provide working backend logic
* Provide frontend kiosk flow
* Provide API endpoints
* Provide database structure
* Ensure the QR code scanning system is fully functional and testable for both Time In and Time Out
