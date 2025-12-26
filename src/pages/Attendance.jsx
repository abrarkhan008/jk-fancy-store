import React, { useState, useEffect } from 'react';
import { MapPin, Clock, CheckCircle, XCircle, Calendar } from 'lucide-react';
import Button from '../components/Button';
import Table from '../components/Table';
import { db, auth } from '../firebase/config';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs,
  updateDoc,
  doc,
  serverTimestamp,
  orderBy 
} from 'firebase/firestore';
import { isWithinStoreRadius, getCurrentLocation } from '../utils/locationService';
import { formatTime, formatDate, calculateHours } from '../utils/helpers';

const Attendance = () => {
  const [loading, setLoading] = useState(false);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [locationStatus, setLocationStatus] = useState(null);
  const [selectedStore, setSelectedStore] = useState('store1');

  useEffect(() => {
    fetchAttendanceRecords();
    checkTodayAttendance();
  }, []);

  const fetchAttendanceRecords = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const q = query(
        collection(db, 'attendance'),
        where('userId', '==', user.uid),
        orderBy('date', 'desc')
      );

      const snapshot = await getDocs(q);
      const records = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate(),
        punchIn: doc.data().punchIn?.toDate(),
        punchOut: doc.data().punchOut?.toDate()
      }));

      setAttendanceRecords(records);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const checkTodayAttendance = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const q = query(
        collection(db, 'attendance'),
        where('userId', '==', user.uid),
        where('date', '>=', today),
        where('date', '<', tomorrow)
      );

      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const data = snapshot.docs[0].data();
        setTodayAttendance({
          id: snapshot.docs[0].id,
          ...data,
          date: data.date?.toDate(),
          punchIn: data.punchIn?.toDate(),
          punchOut: data.punchOut?.toDate()
        });
      }
    } catch (error) {
      console.error('Error checking today attendance:', error);
    }
  };

  const handlePunchIn = async () => {
    setLoading(true);
    setLocationStatus(null);

    try {
      // Check if user is within store radius
      const locationCheck = await isWithinStoreRadius(selectedStore);

      if (!locationCheck.isWithin) {
        setLocationStatus({
          type: 'error',
          message: `You must be within ${locationCheck.distance}m of ${locationCheck.storeName}. You are ${locationCheck.distance}m away.`
        });
        setLoading(false);
        return;
      }

      // Mark attendance
      const user = auth.currentUser;
      const attendanceData = {
        userId: user.uid,
        userName: user.displayName || user.phoneNumber,
        storeId: selectedStore,
        date: serverTimestamp(),
        punchIn: serverTimestamp(),
        punchOut: null,
        location: {
          latitude: locationCheck.userLocation.latitude,
          longitude: locationCheck.userLocation.longitude,
          accuracy: locationCheck.userLocation.accuracy
        },
        totalHours: 0
      };

      const docRef = await addDoc(collection(db, 'attendance'), attendanceData);
      
      setLocationStatus({
        type: 'success',
        message: 'Punch-in successful! ✅'
      });

      setTodayAttendance({
        id: docRef.id,
        ...attendanceData,
        date: new Date(),
        punchIn: new Date()
      });

      await fetchAttendanceRecords();
    } catch (error) {
      console.error('Error punching in:', error);
      setLocationStatus({
        type: 'error',
        message: error.message || 'Failed to punch in. Please enable location services.'
      });
    }

    setLoading(false);
  };

  const handlePunchOut = async () => {
    if (!todayAttendance) return;

    setLoading(true);
    setLocationStatus(null);

    try {
      // Check location again
      const locationCheck = await isWithinStoreRadius(selectedStore);

      if (!locationCheck.isWithin) {
        setLocationStatus({
          type: 'error',
          message: `You must be within ${locationCheck.distance}m of the store to punch out.`
        });
        setLoading(false);
        return;
      }

      const punchOutTime = new Date();
      const hours = calculateHours(todayAttendance.punchIn, punchOutTime);

      await updateDoc(doc(db, 'attendance', todayAttendance.id), {
        punchOut: serverTimestamp(),
        totalHours: parseFloat(hours)
      });

      setLocationStatus({
        type: 'success',
        message: `Punch-out successful! Total hours: ${hours} ✅`
      });

      await checkTodayAttendance();
      await fetchAttendanceRecords();
    } catch (error) {
      console.error('Error punching out:', error);
      setLocationStatus({
        type: 'error',
        message: 'Failed to punch out. Please try again.'
      });
    }

    setLoading(false);
  };

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (row) => formatDate(row.date)
    },
    {
      key: 'punchIn',
      label: 'Punch In',
      render: (row) => formatTime(row.punchIn)
    },
    {
      key: 'punchOut',
      label: 'Punch Out',
      render: (row) => row.punchOut ? formatTime(row.punchOut) : '-'
    },
    {
      key: 'totalHours',
      label: 'Total Hours',
      render: (row) => row.totalHours ? `${row.totalHours}h` : '-'
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
          row.punchOut 
            ? 'bg-green-100 text-green-800' 
            : 'bg-yellow-100 text-yellow-800'
        }`}>
          {row.punchOut ? 'Complete' : 'In Progress'}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Attendance</h1>
        <p className="text-gray-600">Mark your attendance with location verification</p>
      </div>

      {/* Punch In/Out Card */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Today's Attendance</h2>
            <p className="text-sm text-gray-600 flex items-center mt-1">
              <Calendar size={16} className="mr-1" />
              {formatDate(new Date())}
            </p>
          </div>
        </div>

        {/* Store Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Store
          </label>
          <select
            value={selectedStore}
            onChange={(e) => setSelectedStore(e.target.value)}
            disabled={todayAttendance !== null}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-200"
          >
            <option value="store1">JK Fancy Store - Main</option>
            <option value="store2">JK Fancy Store - Branch</option>
          </select>
        </div>

        {/* Status Display */}
        {todayAttendance ? (
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="text-primary-600" />
                <span className="font-semibold text-gray-800">Punch-in recorded</span>
              </div>
              <span className="text-sm text-gray-600">
                {formatTime(todayAttendance.punchIn)}
              </span>
            </div>

            {todayAttendance.punchOut ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="text-green-600" />
                  <span className="font-semibold text-gray-800">Punch-out recorded</span>
                </div>
                <span className="text-sm text-gray-600">
                  {formatTime(todayAttendance.punchOut)}
                </span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Clock className="text-orange-500 animate-pulse" />
                <span className="text-orange-600 font-semibold">Currently working...</span>
              </div>
            )}
          </div>
        ) : null}

        {/* Location Status Message */}
        {locationStatus && (
          <div className={`p-4 rounded-lg mb-6 ${
            locationStatus.type === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            <div className="flex items-start space-x-2">
              {locationStatus.type === 'success' ? (
                <CheckCircle size={20} className="flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle size={20} className="flex-shrink-0 mt-0.5" />
              )}
              <p className="text-sm font-medium">{locationStatus.message}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {!todayAttendance ? (
            <Button
              onClick={handlePunchIn}
              loading={loading}
              icon={MapPin}
              fullWidth
            >
              Punch In
            </Button>
          ) : !todayAttendance.punchOut ? (
            <Button
              onClick={handlePunchOut}
              loading={loading}
              variant="danger"
              icon={MapPin}
              fullWidth
            >
              Punch Out
            </Button>
          ) : (
            <div className="col-span-2 text-center py-4">
              <p className="text-green-600 font-semibold">
                ✅ Attendance marked for today!
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Total hours: {todayAttendance.totalHours}h
              </p>
            </div>
          )}
        </div>

        <p className="text-xs text-gray-500 mt-4 text-center">
          📍 Location verification required. You must be at the store location.
        </p>
      </div>

      {/* Attendance History */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Attendance History</h2>
        <Table columns={columns} data={attendanceRecords} />
      </div>
    </div>
  );
};

export default Attendance;
