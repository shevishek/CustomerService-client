import React from 'react';
import { useDaylyScoreQuery, useDaylyimprovetipsQuery, useWeeklyScoreQuery } from '../redux/api';
import { useSelector } from 'react-redux';
import {

  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer

} from 'recharts';
// ייבוא אייקון Printer מ-lucide-react
import { Award, Clock, Smile, MessageSquare, Calendar, Phone, Percent, Printer } from 'lucide-react';
import { Box, CircularProgress, Alert, Button } from '@mui/material';
import './AgentDashboard.css';

const renderAvgBadge = (isAbove) => {
  if (isAbove === undefined || isAbove === null) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', fontSize: '12px', fontWeight: '500' }}>
      <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '2px', backgroundColor: isAbove ? '#22c55e' : '#ef4444' }} />
      <span style={{ color: isAbove ? '#16a34a' : '#dc2626' }}>
        {isAbove ? 'גבוה מהממוצע' : 'נמוך מהממוצע'}
      </span>
    </div>
  );
};
const AgentDashboard = ({ operatorId: propId, name: propName }) => {

  const reduxId = useSelector((state) => state.auth?.operator?.operatorId);

  const currentId = propId || reduxId;


  const reduxName = useSelector((state) => state.auth?.operator?.firstName || "נציג/ה");

  const userName = propName || reduxName;

  const { data: tipsData, isLoading: isTipsLoading, isError: isTipsError } = useDaylyimprovetipsQuery(currentId, { skip: !currentId });

  const { data: rawData, isLoading, isError } = useDaylyScoreQuery(currentId, { skip: !currentId });

  const { data: weeklyData, isLoading: isWeekLoading, isError: isErrorLoading } = useWeeklyScoreQuery(currentId, { skip: !currentId });

  const daiesTranslations = {

    0: "יום ראשון", 1: "יום שני", 2: "יום שלישי", 3: "יום רביעי", 4: "יום חמישי", 5: "יום שישי", 6: "שבת"

  };

  const performanceData = React.useMemo(() => {

    if (!weeklyData || !Array.isArray(weeklyData)) return [];

    return [...weeklyData].reverse().map((item, index) => {

      const dayValue = item.dayName !== undefined && item.dayName !== null ? item.dayName : index;

      return {

        day: daiesTranslations[dayValue] || `יום ${dayValue}`,

        score: item.overallScore ? Number(item.overallScore).toFixed(2) : 0,

        operatorToneScore: item.operatorToneScore ? Number(item.operatorToneScore).toFixed(2) : 0,

        conflictResolutionScore: item.conflictResolutionScore ? Number(item.conflictResolutionScore).toFixed(2) : 0,

        professionalismScore: item.professionalismScore ? Number(item.professionalismScore).toFixed(2) : 0

      };

    });

  }, [weeklyData]);

  const totalWeeklyCalls = React.useMemo(() => {

    if (!weeklyData || !Array.isArray(weeklyData)) return 0;

    return weeklyData.reduce((sum, item) => {

      const calls = item.sumDailyCalls ? Number(item.sumDailyCalls) : 0;

      return sum + (isNaN(calls) ? 0 : calls);

    }, 0);

  }, [weeklyData]);

  const latestStats = React.useMemo(() => {

    if (!rawData || !Array.isArray(rawData) || rawData.length === 0) return null;

    return rawData[rawData.length - 1];

  }, [rawData]);

  // print function
  const handlePrint = () => {

    window.print();

  };
  if (isLoading || isTipsLoading || isWeekLoading) return (

    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>

      <CircularProgress />

    </Box>

  );

  if (isError || isErrorLoading) return (

    <Box sx={{ p: 3 }}>

      <Alert severity="error">שגיאה בטעינת הנתונים</Alert>

    </Box>
  );
  const tipTranslations = {
    0: "היית נהדר כל הכבוד!", 1: "דבר ברור יותר", 2: "היה סבלני עם הלקוח ",

    3: "הקפד על דיבור ברור וזמן שיחה", 4: "ודא שסגרת את הפנייה כראוי", 5: "הקפד על בהירות והסבר ללקוח",
  };
  return (
    <div className="dashboard-page" dir="rtl">
      <div className="container-center">      
        {/* Header */}
       <div className="header-flex">
          <div>
            <h1 className="title-main">האזור האישי שלי</h1>
            <p className="subtitle">שלום {userName}, הנה סיכום הביצועים שלך.</p>
          </div>        
          {/* קונטיינר לכפתורים והתאריך */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {/* כפתור הדפסה חדש עם מחלקה ייעודית להסתרה בהדפסה */}
            <Button
              className="no-print"
              variant="outlined"
              startIcon={<Printer size={18} />}
              onClick={handlePrint}
              sx={{ borderColor: '#6366f1', color: '#6366f1', '&:hover': { borderColor: '#4f46e5', backgroundColor: '#eef2ff' } }}
            >
              הדפס דוח
            </Button>
            <div className="date-badge" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <Calendar size={20} color="blue"/>
               <span className="font-medium">{new Date().toLocaleDateString('he-IL')}</span>
            </div>
          </div>
        </div>
        {/* Stats Grid */}
<div className="stats-grid">
          <StatCard title="שיחות היו היום" value={latestStats?.sumDailyCalls || "0"} trend="סה''כ שיחות נכנסות" icon={<Phone size={28} />} color="blue" />

          <StatCard title="ציון גובה טון" value={Number(latestStats?.operatorToneScore || "0").toFixed(2)} trend={
      <div>
        <div>{latestStats?.operatorToneScore > 80 ? "עומד ביעד" : "טעון שיפור"}</div>
        {renderAvgBadge(latestStats?.isToneAboveCompanyAvg)}
      </div>
    } icon={<Award size={28} />} color="indigo" />

          <StatCard title="פתרון קונפליקטים" value={Number(latestStats?.conflictResolutionScore || "--:--").toFixed(2)} trend={
      <div>
        <div>ממוצע יומי</div>
        {renderAvgBadge(latestStats?.isConflictAboveCompanyAvg)}
      </div>
    } icon={<Clock size={28} />} color="emerald" />

          <StatCard title="זמן טיפול (AHT)" value={`${Number(latestStats?.professionalismScore || 0).toFixed(2)}%`} trend={
      <div>
        <div>על סמך שיחות אחרונות</div>
        {renderAvgBadge(latestStats?.isProfessionalismAboveCompanyAvg)}
      </div>
    } icon={<Smile size={28} />} color="amber" />

          <StatCard title="ממוצע כללי" value={`${Number(latestStats?.overallScore || 0).toFixed(2)}%`} trend={
      <div>
        <div>על סמך שיחות אחרונות</div>
        {renderAvgBadge(latestStats?.isOverallAboveCompanyAvg)}
      </div>
    } icon={<Percent size={28} />} color="Teal" />

        </div>



        {/* Layout המרכזי */}

<div className="main-layout">
         

          {/* Chart Card */}

          <div className="chart-card">

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1E293B', margin: 0 }}>מגמת שיפור שבועית</h3>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>

                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#6366f1', backgroundColor: '#EEF2FF', padding: '0.25rem 0.75rem', borderRadius: '999px' }}>נתוני אמת</span>

                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#6366f1', backgroundColor: '#EEF2FF', padding: '0.25rem 0.75rem', borderRadius: '999px' }}>סך השיחות השבוע: {totalWeeklyCalls}</span>

              </div>

            </div>

            <div style={{ height: '18rem', width: '100%' }}>

              <ResponsiveContainer width="99%" height="100%">

                <AreaChart data={performanceData} margin={{ right: 20, left: 20, bottom: 5, top: 20 }}>

                  <defs>

                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient>

                    <linearGradient id="colorTone" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>

                    <linearGradient id="colorConflict" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.1}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="day" interval={0} axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: '11px' }} dy={10} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                  <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" name="ציון כללי" />
                  <Area type="monotone" dataKey="operatorToneScore" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorTone)" name="טון נציג" />
                  <Area type="monotone" dataKey="conflictResolutionScore" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorConflict)" name="פתרון קונפליקטים" />
                  <Area type="monotone" dataKey="professionalismScore" stroke="#3b82f6" strokeWidth={2} fillOpacity={0} name="מקצועיות" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/* Insights Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="insights-card">
              <h3 style={{ fontWeight: 'bold', color: '#1E293B', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MessageSquare size={18} color="#6366f1" /> טיפים לשיפור היום
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                {tipsData && tipsData.length > 0 ? (

                  tipsData.map((tip, index) => {

                    const tipValue = typeof tip === 'object' ? tip.improvementTips : tip;      

                    return (

                      <li key={index} style={{ fontSize: '0.875rem', color: '#475569', backgroundColor: '#F8FAFC', padding: '0.75rem', borderRadius: '0.5rem', borderRight: '4px solid #6366f1' }}>

                        {tipTranslations[tipValue] || `טיפ מספר ${tipValue}`}

                      </li>

                    );
                  })
                ) : (

                  <li style={{ fontSize: '0.875rem', color: '#94A3B8' }}>אין טיפים חדשים כרגע, המשך בעבודה הטובה!</li>

                )}
              </ul>
            </div>        
            <div className="target-card">

              <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem', margin: 0 }}>היעד השבועי שלך</h3>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.5rem' }}>

                <span style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>100%</span>

                <span style={{ color: '#94A3B8', fontSize: '0.875rem' }}>{Number(latestStats?.overallScore || 0).toFixed(2)}% כעת</span>

              </div>

              <div className="progress-bg">

                <div className="progress-fill" style={{ width: `${latestStats?.overallScore || 0}%` }}></div>

              </div>

            </div>

          </div>



        </div>

      </div>

    </div>

  );

};



const StatCard = ({ title, value, trend, icon, color }) => {

  const colorMap = {

    indigo: { text: '#4f46e5', bg: '#eef2ff' },

    emerald: { text: '#059669', bg: '#ecfdf5' },

    amber: { text: '#d97706', bg: '#fffbeb' },

    blue: { text: '#2563eb', bg: '#eff6ff' },

    Teal: { text: '#C026D3', bg: '#f9f2fa' }

  };



  return (

    <div className="stat-card">

      <div>

        <p style={{ color: '#64748B', fontWeight: 500, fontSize: '0.875rem', marginBottom: '0.25rem', margin: 0 }}>{title}</p>

        <h4 style={{ fontSize: '1.875rem', fontWeight: 900, color: '#1E293B', margin: 0 }}>{value}</h4>

        <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#94A3B8', marginTop: '0.5rem', margin: 0 }}>{trend}</p>

      </div>

      <div style={{

        padding: '1rem', borderRadius: '1rem',

        color: colorMap[color].text, backgroundColor: colorMap[color].bg,

        display: 'flex', alignItems: 'center', justifyContent: 'center'

      }}>

        {icon}

      </div>

    </div>

  );

};



export default AgentDashboard; 

