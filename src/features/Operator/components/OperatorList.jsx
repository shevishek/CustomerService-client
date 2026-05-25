import React, { useState, useMemo } from 'react';
import { 
  Button, CircularProgress, Alert, Box, 
  Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Paper, Typography,
  FormControl, InputLabel, Select, MenuItem,TextField
} from '@mui/material';
import AddOperator from './AddOperator';
import OperatorRow from './OperatorRow';
import { useSelector } from 'react-redux'; // <--- 1. ייבוא ה-Selector לקריאת נתוני המשתמש
import { 
  useGetAllOperatorsQuery, 
  useDeleteOperatorMutation, 
} from '../redux/api';
import { useGetAllCompaniesQuery } from '../../company/redux/api';

const OperatorsList = () => {
  // 2. שליפת פרטי המשתמש המחובר מה-Redux (תתאימי לנתיב הסטייט אצלך במערכת)
  const currentUser = useSelector((state) => state.auth?.operator);
  console.log("role",currentUser?.role)
  const isSystemAdmin = currentUser?.role === 2; // בדיקה האם מנהל מערכת

  // שליפת נתונים - ה-Hook הזה עכשיו יקבל מהשרת רשימה מסוננת או מלאה אוטומטית!
  const { data: list = [], isLoading, isError, error } = useGetAllOperatorsQuery();
  const { data: companies = [] } = useGetAllCompaniesQuery();
  const [deleteOperator] = useDeleteOperatorMutation();

  // State עבור הפילטר (יהיה שימושי רק למנהל מערכת)
  const [selectedCompanyId, setSelectedCompanyId] = useState('all');
  const [searchField, setSearchField] = useState('name'); // ברירת מחדל: סינון לפי שם
  const [searchQuery, setSearchQuery] = useState(''); // שורת חיפוש

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedOperator, setSelectedOperator] = useState(null);

  //הסינוןן
 const filteredList = useMemo(() => {
  let filtered = list;

  if (isSystemAdmin && selectedCompanyId !== 'all') {
    filtered = filtered.filter(op => (op.companyId || op.CompanyId) === selectedCompanyId);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(op => {
      // נבחר את השדה הנכון לפי מה שהמשתמש בחר בסלקט
      const valueToSearch = op[searchField] || op[searchField.charAt(0).toUpperCase() + searchField.slice(1)] || '';
     
        return String(valueToSearch).toLowerCase().includes(q);  
      return String(valueToSearch).toLowerCase().includes(q);
    });
  }

  return filtered;
}, [list, selectedCompanyId, searchQuery, searchField, isSystemAdmin]);

  const handleEditClick = (operator) => {
    setSelectedOperator(operator);
    setIsDialogOpen(true); 
  };

  const handleAddNewClick = () => {
    setSelectedOperator(null); 
    setIsDialogOpen(true);
  };

  const handleDelete = async (operator) => {
    const id = operator.operatorId || operator.OperatorId;
    if (window.confirm("האם הינך בטוח?")) {
      try {
        await deleteOperator(id).unwrap();
      } catch (err) {
        console.error("Delete failed:", err);
      }
    }
  };

  if (isLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;
  if (isError) return <Alert severity="error">שגיאה בטעינת נתונים: {error?.message || 'שגיאה לא ידועה'}</Alert>;

  return (
    <Box sx={{ padding: '20px' }} dir="rtl">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>רשימת טלפניות</Typography>
        <Button variant="contained" onClick={handleAddNewClick}>
          הוספת טלפנית חדשה
        </Button>
      </Box>

      {/* 3. הצגה מותנית: שורת הסינון תוצג אך ורק למנהל מערכת (SystemAdmin) */}
      
  <Box sx={{ 
    mb: 3, 
    p: 2, 
    borderRadius: '12px', 
    backgroundColor: '#f9f9f9', 
    border: '1px solid #e0e0e0', 
    display: 'flex', 
    gap: 2, 
    alignItems: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
  }}>
   { isSystemAdmin && (
    <FormControl sx={{ minWidth: 200, backgroundColor: 'white' }}>
      <InputLabel id="company-filter-label">סנן לפי חברה</InputLabel>
      <Select
        labelId="company-filter-label"
        value={selectedCompanyId}
        label="סנן לפי חברה"
        onChange={(e) => setSelectedCompanyId(e.target.value)}
      >
        <MenuItem value="all">כל הטלפניות</MenuItem>
        {companies.map((company) => (
          <MenuItem key={company.companyId || company.CompanyId} value={company.companyId || company.CompanyId}>
            {company.companyName || company.CompanyName}
          </MenuItem>
        ))}
      </Select>
    </FormControl>)}

    {/* 2. בחירת סוג סינון */}
    <FormControl sx={{ minWidth: 150, backgroundColor: 'white' }}>
      <InputLabel>חפש לפי...</InputLabel>
      <Select
        value={searchField}
        label="חפש לפי..."
        onChange={(e) => {
          setSearchField(e.target.value);
          setSearchQuery(''); 
        }}
      >
        <MenuItem value="firstName">שם</MenuItem>
        <MenuItem value="phone">טלפון</MenuItem>
        <MenuItem value="mail">אימייל</MenuItem>
      </Select>
    </FormControl>

    {/* 3. תיבת החיפוש - הסרתי size="small" כדי שתהיה בגובה של הסלקטים */}
    <TextField
      label={`חיפוש לפי ${searchField === 'firstName' ? 'שם' : searchField === 'phone' ? 'טלפון' : 'אימייל'}`}
      variant="outlined"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      sx={{ flexGrow: 1, backgroundColor: 'white' }}
    />
  </Box>

      
      
      <TableContainer component={Paper} sx={{ borderRadius: '15px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell />
              <TableCell align="right">טלפון</TableCell>
              <TableCell align="right">שם</TableCell>
              <TableCell align="right">אימייל</TableCell>
              <TableCell align="right">פעולות</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredList.map((op, index) => (
              <OperatorRow 
                key={op.operatorId || op.OperatorId || index} 
                op={op} 
                onEdit={handleEditClick} 
                onDelete={handleDelete} 
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <AddOperator 
        open={isDialogOpen} 
        handleClose={() => setIsDialogOpen(false)} 
        operatorToEdit={selectedOperator}
      />

      {filteredList.length === 0 && (
        <Typography sx={{ mt: 3, textAlign: 'center', color: 'text.secondary' }}>
          לא נמצאו טלפניות העונות לסינון שנבחר.
        </Typography>
      )}
    </Box>
  );
};

export default OperatorsList;