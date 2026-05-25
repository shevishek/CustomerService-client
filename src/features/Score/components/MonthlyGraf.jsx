import React, { useRef, useState } from 'react';
import { useMonthlyScoreGrafQuery, useAllDayCallsQuery, useAllWeekCallsQuery } from '../redux/api';
import { useSelector } from 'react-redux';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useReactToPrint } from 'react-to-print';
import { CircularProgress, Alert, Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Collapse, IconButton } from '@mui/material'; // הוספנו Collapse ו-IconButton
import { Calendar, Printer, ChevronDown, ChevronUp } from 'lucide-react'; // הוספנו חצים

const daiesTranslations = {
  0: "יום ראשון", 1: "יום שני", 2: "יום שלישי", 3: "יום רביעי", 4: "יום חמישי", 5: "יום שישי", 6: "שבת"
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload; // הנתונים המלאים של הנקודה
    return (
      <Box sx={{ backgroundColor: '#fff', p: 2, border: '1px solid #ccc', borderRadius: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>{`שיחה: ${label}`}</Typography>
        {payload.map((entry, index) => (
          <Typography key={index} variant="body2" sx={{ color: entry.color }}>
            {`${entry.name}: ${entry.value.toFixed(2)}`}
          </Typography>
        ))}
        {data.generalNotes && (
          <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary', borderTop: '1px solid #eee', pt: 1 }}>
            <strong>הערות: </strong> {data.generalNotes}
          </Typography>
        )}
      </Box>
    );
  }
  return null;
};
const MonthlyGraf = () => {
  const currentId = useSelector((state) => state.auth?.operator?.operatorId);
  const userName = useSelector((state) => state.auth?.operator?.firstName || "נציג/ה");
  const componentRef = useRef(null);
  const [showTips, setShowTips] = useState(false);

  const { data: rawMonthlyData = [], isLoading: isLoadingMonthly, isError: isErrorMonthly, error: errorMonthly } = useMonthlyScoreGrafQuery(currentId, { skip: !currentId });
  const { data: rawDailyData = [], isLoading: isLoadingDaily, isError: isErrorDaily, error: errorDaily } = useAllDayCallsQuery(currentId, { skip: !currentId });
  const { data: rawWeeklyData = [], isLoading: isLoadingWeekly, isError: isErrorWeekly, error: errorWeekly } = useAllWeekCallsQuery(currentId, { skip: !currentId });

  const monthlyList = Array.isArray(rawMonthlyData) ? rawMonthlyData : (rawMonthlyData ? [rawMonthlyData] : []);
  const dailyList = Array.isArray(rawDailyData) ? rawDailyData : (rawDailyData ? [rawDailyData] : []);
  const weeklyList = Array.isArray(rawWeeklyData) ? rawWeeklyData : (rawWeeklyData ? [rawWeeklyData] : []);
console.log("dailylist",dailyList)
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: 'דוח מרכז ביצועים אישי',
  });

  if (isLoadingMonthly || isLoadingDaily || isLoadingWeekly) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;
  }

  const hasError = isErrorMonthly || isErrorDaily || isErrorWeekly;
  if (hasError) {
    return (
      <Box sx={{ mt: 2, p: 2 }}>
        {isErrorMonthly && <Alert severity="error" sx={{ mb: 1 }}>שגיאה בנתונים חודשיים: {errorMonthly?.status}</Alert>}
        {isErrorDaily && <Alert severity="error" sx={{ mb: 1 }}>שגיאה בנתונים יומיים: {errorDaily?.status}</Alert>}
        {isErrorWeekly && <Alert severity="error">שגיאה בנתונים שבועיים: {errorWeekly?.status}</Alert>}
      </Box>
    );
  }

  return (
    <Box sx={{ padding: '20px', backgroundColor: '#F1F5F9', minHeight: '100vh' }} dir="rtl">
      
      {/* האזור שמודפס - עכשיו הכל כולל הכל בפנים */}
      <div ref={componentRef} className="dashboard-container" style={{ backgroundColor: '#F1F5F9', padding: '10px' }}>
        
        {/* כותרת הדוח, תאריך וכפתור הדפסה */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <h1 className="title-main">מרכז הביצועים האישי</h1>
            <p className="subtitle">שלום {userName}, הנה סיכום הביצועים שלך.</p>
          </div>

          {/* קבוצה ימנית/שמאלית שמחברת את הכפתור והתאריך יחד */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            
            {/* כפתור ההדפסה - קיבל את הקלאס hide-on-print וגם הגנת sx */}
            <Button 
              className="hide-on-print"
              variant="outlined" 
              startIcon={<Printer size={18} />} 
              onClick={handlePrint} 
              sx={{ 
                borderColor: '#6366f1', 
                color: '#6366f1', 
                '&:hover': { borderColor: '#4f46e5', backgroundColor: '#eef2ff' },
                // הגנה כפולה דרך ה-sx של Material UI להעלמה בהדפסה
                '@media print': { display: 'none !important' } 
              }}
            >
              הדפס דוח
            </Button>

            <div className="date-badge" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={20} color="blue"/>
              <span style={{ fontWeight: 500 }}>{new Date().toLocaleDateString('he-IL')}</span>
            </div>
          </div>
        </div>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>

          {/* ================= גרף 1: נתונים יומיים ================= */}
          <Paper className="print-card" elevation={3} sx={{ p: 3, borderRadius: 4, backgroundColor: '#ffffff' }}>
            <Typography variant="h6" sx={{ mb: 3, textAlign: 'right', color: '#1976d2' }}>
              ביצועים - היום
            </Typography>
            
            <Box sx={{ width: '100%', height: 400 }} dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyList} margin={{ top: 40, right: 40, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                  <XAxis dataKey="scoreId" label={{ value: 'מספר שיחה', position: 'insideBottom', offset: -10 }} />
                  <YAxis domain={[0, 100]} />
                  {/* <Tooltip backgroundColor="#fff" /> */}
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ top: 0 }} />
                  <Line isAnimationActive={false} name="טון" type="monotone" dataKey="operatorToneScore" stroke="#8884d8" strokeWidth={3} dot={{ r: 4 }} />
                  <Line isAnimationActive={false} name="קונפליקטים" type="monotone" dataKey="conflictResolutionScore" stroke="#82ca9d" strokeWidth={3} dot={{ r: 4 }} />
                  <Line isAnimationActive={false} name="מקצועיות" type="monotone" dataKey="professionalismScore" stroke="#ffc658" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
        {/* ================= טבלת הערות יומיות (נפתחת/נסגרת) ================= */}
          <Paper className="print-card" elevation={3} sx={{ p: 3, borderRadius: 4, backgroundColor: '#ffffff' , marginTop: '20px'}}>
            {/* אזור הכותרת שלחיצה עליו תפתח/תסגור את הטבלה */}
            <Box 
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', mb: showTips ? 3 : 0 }} 
              onClick={() => setShowTips(!showTips)}
            >
              <Typography variant="h6" sx={{ textAlign: 'right', color: '#e65100', m: 0 }}>
הערות נקודתיות לשיפור לפי שיחה -היום               </Typography>
              <IconButton size="small">
                {showTips ? <ChevronUp color="#e65100" /> : <ChevronDown color="#e65100" />}
              </IconButton>
            </Box>
            
            {/* האזור שמתכווץ ונפתח */}
            <Collapse in={showTips}>
              <TableContainer>
                <Table sx={{ minWidth: 650 }} aria-label="daily calls notes table" dir="rtl">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                      <TableCell align="right" sx={{ fontWeight: 'bold', width: '15%' }}>מספר שיחה</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold' }}>הערות לשיפור</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dailyList.map((row, index) => (
                      <TableRow
                        key={index}
                        sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { backgroundColor: '#fafafa' } }}
                      >
                        <TableCell align="right" component="th" scope="row">
                          {row.displayId}
                        </TableCell>
                        <TableCell align="right">
                          {row.generalNotes ? row.generalNotes : 'אין הערות'}
                        </TableCell>
                      </TableRow>
                    ))}
                    {dailyList.length === 0 && (
                       <TableRow>
                          <TableCell colSpan={2} align="center">אין נתונים להיום</TableCell>
                       </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Collapse>
          </Paper>
                    </Paper>

          {/* ================= גרף 2: נתונים שבועיים ================= */}
          <Paper className="print-card" elevation={3} sx={{ p: 3, borderRadius: 4, backgroundColor: '#ffffff' }}>
            <Typography variant="h6" sx={{ mb: 3, textAlign: 'right', color: '#459147' }}>
              ביצועים - השבוע החולף (לפי ימים)
            </Typography>
            
            <Box sx={{ width: '100%', height: 400 }} dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyList} margin={{ top: 40, right: 40, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                  <XAxis dataKey="scoreId" tickFormatter={(tick, index) => {
    // אנחנו הולכים לרשימה המקורית, מוצאים את הפריט לפי האינדקס שלו, ומתרגמים את היום
    const currentItem = weeklyList[index];
    if (currentItem) {
      return daiesTranslations[currentItem.dayName];
    }
    return tick;
  }} label={{ value: 'יום בשבוע', position: 'insideBottom', offset: -10 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip labelFormatter={(label, payload) => {
    if (payload && payload.length > 0) {
      return daiesTranslations[payload[0].payload.dayName];
    }
    return label;
  }} backgroundColor="#fff" />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ top: 0 }} />
                  <Line isAnimationActive={false} name="ממוצע יומי (כללי)" type="monotone" dataKey="overallScore" stroke="#d84d84" strokeWidth={3} dot={{ r: 5 }} />
                  <Line isAnimationActive={false} name="מקצועיות" type="monotone" dataKey="professionalismScore" stroke="#ffc658" strokeWidth={2} strokeDasharray="3 3" />
                  <Line isAnimationActive={false} name="טון" type="monotone" dataKey="operatorToneScore" stroke="#8884d8" strokeWidth={2} strokeDasharray="3 3" />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Paper>

        </Box>
      </div>
    </Box>
  );
};

export default MonthlyGraf;