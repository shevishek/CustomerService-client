import React, { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, TextField, Button, 
  CircularProgress, Avatar, Grid 
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import BusinessIcon from '@mui/icons-material/Business';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LockIcon from '@mui/icons-material/Lock';
import { useGetOperatorByIdQuery, useUpdateOperatorMutation } from '../redux/api';
import { useSelector } from 'react-redux';

const SingalOperator = () => {
  // שליפת מזהה הטלפנית הנוכחית מתוך ה-Redux
const operatorId = useSelector((state) => state.auth?.operator?.operatorId || state.auth?.operator?.id);
console.log("Current operatorId from Redux:", operatorId);

  const { data: operator, isLoading, isError } = useGetOperatorByIdQuery(operatorId, { skip: !operatorId });
  const [updateOperator, { isLoading: isUpdating }] = useUpdateOperatorMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    mail: '',
    phone: '',
    passwordHash: '123',
    companyId: '',
    role: 0,
    hireDate: ''
  });

  // סנכרון הנתונים מהשרת אל הסטייט המקומי
  useEffect(() => {
    if (operator) {
      setFormData({
        firstName: operator.firstName || operator.FirstName || '',
        lastName: operator.lastName || operator.LastName || '',
        mail: operator.mail || operator.Mail || '',
        phone: operator.phone || operator.Phone || '',
        passwordHash: operator.passwordHash || operator.PasswordHash || '123',
        companyId: operator.companyId || operator.CompanyId || '',
        role: operator.role !== undefined ? operator.role : (operator.Role !== undefined ? operator.Role : 0),
        hireDate: operator.hireDate || operator.HireDate || new Date().toISOString().split('T')[0]
      });
    }
  }, [operator]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
  try {
    // יצירת האובייקט המלא שהשרת מצפה לקבל, כולל ה-operatorId והנתונים שהשתנו
    const payloadToBackend = {
      operatorId: operatorId, // חיוני עבור ה-DB בשרת!
      firstName: formData.firstName,
      lastName: formData.lastName,
      mail: formData.mail,
      phone: formData.phone,
      passwordHash: formData.passwordHash,
      companyId: formData.companyId,
      role: formData.role,
      hireDate: formData.hireDate
    };

    console.log("Sending data to server:", payloadToBackend);

    // הפעלת ה-Mutation המוכן שלך
    await updateOperator({ 
      id: operatorId, 
      data: payloadToBackend 
    }).unwrap();
    
    // אם הכל הצליח, נסגור את מצב העריכה
    setIsEditing(false);
    
  } catch (err) {
    // במקרה של שגיאה, תוכלי לראות ב-Console בדיוק מה השרת החזיר
    console.error("Failed to update operator: ", err);
  }
};

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  if (isError || !operator) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" color="error">שגיאה בטעינת פרטי הטלפנית או שלא נמצאו נתונים.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 4, maxWidth: 650, margin: '0 auto' }} dir="rtl">
      {/* כותרת עמוד מרכזית */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', mb: 4 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 64, height: 64, mb: 2, boxShadow: 2 }}>
          <PersonIcon fontSize="large" />
        </Avatar>
        <Typography variant="h4" sx={{ fontWeight: '700', color: '#0f172a' }}>
          פרופיל טלפנית
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          ניהול ועדכון פרטי כוח האדם והגדרות החשבון במערכת
        </Typography>
      </Box>

      {/* כרטיס המידע הראשי */}
      <Paper elevation={0} sx={{ p: 4, borderRadius: '16px', border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
          
          {/* שדה 1: שם פרטי ושם משפחה בשורה אחת */}
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <PersonIcon sx={{ color: 'primary.main', fontSize: '20px' }} />
                <Typography variant="subtitle1" sx={{ fontWeight: '600', color: '#475569' }}>
                  שם פרטי
                </Typography>
              </Box>
              {isEditing ? (
                <TextField
                  fullWidth
                  size="small"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  variant="outlined"
                />
              ) : (
                <Box sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                  <Typography variant="body1" sx={{ fontWeight: '500', color: '#0f172a' }}>
                    {formData.firstName || "לא הוגדר שם"}
                  </Typography>
                </Box>
              )}
            </Grid>

            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <PersonIcon sx={{ color: 'primary.main', fontSize: '20px' }} />
                <Typography variant="subtitle1" sx={{ fontWeight: '600', color: '#475569' }}>
                  שם משפחה
                </Typography>
              </Box>
              {isEditing ? (
                <TextField
                  fullWidth
                  size="small"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  variant="outlined"
                />
              ) : (
                <Box sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                  <Typography variant="body1" sx={{ fontWeight: '500', color: '#0f172a' }}>
                    {formData.lastName || "לא הוגדר שם משפחה"}
                  </Typography>
                </Box>
              )}
            </Grid>
          </Grid>

          {/* שדה 2: דואר אלקטרוני */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <EmailIcon sx={{ color: 'primary.main', fontSize: '20px' }} />
              <Typography variant="subtitle1" sx={{ fontWeight: '600', color: '#475569' }}>
                כתובת אימייל
              </Typography>
            </Box>
            {isEditing ? (
              <TextField
                fullWidth
                size="small"
                name="mail"
                type="email"
                value={formData.mail}
                onChange={handleChange}
                variant="outlined"
              />
            ) : (
              <Box sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                <Typography variant="body1" sx={{ color: '#0f172a', direction: 'ltr', textAlign: 'right' }}>
                  {formData.mail || "לא הוגדרה כתובת מייל"}
                </Typography>
              </Box>
            )}
          </Box>

          {/* שדה 3: טלפון */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <PhoneIcon sx={{ color: 'primary.main', fontSize: '20px' }} />
              <Typography variant="subtitle1" sx={{ fontWeight: '600', color: '#475569' }}>
                מספר טלפון
              </Typography>
            </Box>
            {isEditing ? (
              <TextField
                fullWidth
                size="small"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                variant="outlined"
              />
            ) : (
              <Box sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                <Typography variant="body1" sx={{ color: '#0f172a' }}>
                  {formData.phone || "לא הוגדר מספר טלפון"}
                </Typography>
              </Box>
            )}
          </Box>

          {/* שדה 4: סיסמה (ניתן לעריכה) */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <LockIcon sx={{ color: 'primary.main', fontSize: '20px' }} />
              <Typography variant="subtitle1" sx={{ fontWeight: '600', color: '#475569' }}>
                סיסמה (Hash)
              </Typography>
            </Box>
            {isEditing ? (
              <TextField
                fullWidth
                size="small"
                name="passwordHash"
                type="password"
                value={formData.passwordHash}
                onChange={handleChange}
                variant="outlined"
              />
            ) : (
              <Box sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                <Typography variant="body1" sx={{ color: '#0f172a' }}>
                  ********
                </Typography>
              </Box>
            )}
          </Box>

          {/* שדות נעולים לחלוטין (קוד חברה, תפקיד, תאריך העסקה) */}
          <Box sx={{ bgcolor: '#f1f5f9', p: 2, borderRadius: '12px', border: '1px dashed #cbd5e1', mt: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: '700', color: '#64748b', display: 'block', mb: 2 }}>
              נתוני מערכת קבועים (לא ניתנים לשינוי)
            </Typography>
            
            <Grid container spacing={2}>
              {/* קוד חברה */}
              <Grid item xs={12} sm={4}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <BusinessIcon sx={{ color: '#64748b', fontSize: '18px' }} />
                  <Typography variant="caption" sx={{ fontWeight: '600', color: '#64748b' }}>
                    קוד חברה
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: '600', color: '#334155' }}>
                  {formData.companyId || "ללא חברה"}
                </Typography>
              </Grid>

              {/* תפקיד */}
              <Grid item xs={12} sm={4}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <AdminPanelSettingsIcon sx={{ color: '#64748b', fontSize: '18px' }} />
                  <Typography variant="caption" sx={{ fontWeight: '600', color: '#64748b' }}>
                    תפקיד
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: '600', color: '#334155' }}>
                  {formData.role === 0 ? "טלפנית (מפתח 0)" : `קוד תפקיד: ${formData.role}`}
                </Typography>
              </Grid>

              {/* תאריך העסקה */}
              <Grid item xs={12} sm={4}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <CalendarMonthIcon sx={{ color: '#64748b', fontSize: '18px' }} />
                  <Typography variant="caption" sx={{ fontWeight: '600', color: '#64748b' }}>
                    תאריך העסקה
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: '600', color: '#334155' }}>
                  {formData.hireDate}
                </Typography>
              </Grid>
            </Grid>
          </Box>

          {/* כפתורי פעולה דינמיים */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            {!isEditing ? (
              <Button 
                variant="contained" 
                startIcon={<EditIcon sx={{ ml: 1, mr: 0 }} />} 
                onClick={() => setIsEditing(true)}
                sx={{ borderRadius: '8px', px: 4, py: 1, fontWeight: 'bold' }}
              >
                ערוך פרטים
              </Button>
            ) : (
              <Box sx={{ display: 'flex', gap: 2, width: '100%', justifyContent: 'flex-end' }}>
                <Button 
                  variant="outlined" 
                  color="error" 
                  startIcon={<CancelIcon sx={{ ml: 1, mr: 0 }} />}
                  disabled={isUpdating}
                  onClick={() => {
                    setIsEditing(false);
                    // ביטול מחזיר את הנתונים למצבם המקורי מהשרת
                    setFormData({
                      firstName: operator.firstName || operator.FirstName || '',
                      lastName: operator.lastName || operator.LastName || '',
                      mail: operator.mail || operator.Mail || '',
                      phone: operator.phone || operator.Phone || '',
                      passwordHash: operator.passwordHash || operator.PasswordHash || '123',
                      companyId: operator.companyId || operator.CompanyId || '',
                      role: operator.role !== undefined ? operator.role : (operator.Role !== undefined ? operator.Role : 0),
                      hireDate: operator.hireDate || operator.HireDate || new Date().toISOString().split('T')[0]
                    });
                  }}
                  sx={{ borderRadius: '8px', fontWeight: 'bold' }}
                >
                  ביטול
                </Button>
                <Button 
                  variant="contained" 
                  color="success" 
                  startIcon={isUpdating ? <CircularProgress size={20} color="inherit" /> : <SaveIcon sx={{ ml: 1, mr: 0 }} />}
                  onClick={handleSave}
                  disabled={isUpdating}
                  sx={{ borderRadius: '8px', px: 4, fontWeight: 'bold' }}
                >
                  {isUpdating ? 'שומר...' : 'שמור שינויים'}
                </Button>
              </Box>
            )}
          </Box>

        </Box>
      </Paper>
    </Box>
  );
};

export default SingalOperator;