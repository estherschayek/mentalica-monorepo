import React, { useEffect, useState } from "react";
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  Typography,
  CircularProgress,
  TextField,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TableContainer,
} from "@mui/material";

const Dashboard = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetch("http://localhost:3000/notification/api/all")
      .then((res) => res.json())
      .then((data) => {
        setNotifications(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("שגיאה בקבלת נתונים:", err);
        setLoading(false);
      });
  }, []);

  const filteredNotifications = notifications.filter((n) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      n._id.toLowerCase().includes(term) ||
      (n.title && n.title.toLowerCase().includes(term)) ||
      (n.bodyHtml && n.bodyHtml.toLowerCase().includes(term));
    const matchesStatus = statusFilter ? n.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const highlightText = (text, term) => {
    if (!term) return text;
    const parts = text.split(new RegExp(`(${term})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === term.toLowerCase() ? (
        <span key={i} style={{ backgroundColor: "yellow" }}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  if (loading) return <CircularProgress />;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        mt: 4,
      }}
    >
      <Paper sx={{ p: 4, width: "95%", maxWidth: "95%", overflowX: "auto" }}>
        <Typography variant="h4" gutterBottom>
          📋 רשימת הודעות
        </Typography>

        <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
          <TextField
            label="חיפוש לפי מזהה, כותרת או תוכן"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
          />

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>סטטוס</InputLabel>
            <Select
              value={statusFilter}
              label="סטטוס"
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="">הכל</MenuItem>
              <MenuItem value="queued">queued</MenuItem>
              <MenuItem value="sent">sent</MenuItem>
              <MenuItem value="scheduled">scheduled</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader sx={{ minWidth: 1200 }}>
            <TableHead>
              <TableRow>
                <TableCell align="center">מזהה</TableCell>
                <TableCell align="center">מזהה קצר</TableCell>
                <TableCell align="center">נוצר על ידי</TableCell>
                <TableCell align="center">כיוון הודעה</TableCell>
                <TableCell align="center">שולח</TableCell>
                <TableCell align="center">נמען</TableCell>
                <TableCell align="center">ערוץ</TableCell>
                <TableCell align="center">עדיפות</TableCell>
                <TableCell align="center">סוג</TableCell>
                <TableCell align="center">קוד סוג</TableCell>
                <TableCell align="center">מודול</TableCell>
                <TableCell align="center">תבנית</TableCell>
                <TableCell align="center">סטטוס</TableCell>
                <TableCell align="center">ניסיונות שליחה</TableCell>
                <TableCell>כותרת הודעה</TableCell>
                <TableCell>תוכן הודעה</TableCell>
                <TableCell align="center">IP מקור</TableCell>
                <TableCell align="center">תאריך יצירה</TableCell>
                <TableCell align="center">תאריך עדכון</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredNotifications.map((n) => (
                <TableRow key={n._id}>
                  <TableCell align="center">
                    {highlightText(n._id, searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.shortId || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.createdBy || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.direction || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.sender || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.targetEmail || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.channel || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.priority || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.type || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.typeCode || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.module || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.templateKey || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.status || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">{n.attempts}</TableCell>
                  <TableCell>
                    {highlightText(n.title || "", searchTerm)}
                  </TableCell>
                  <TableCell>
                    {highlightText(n.bodyHtml || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {highlightText(n.sourceIp || "", searchTerm)}
                  </TableCell>
                  <TableCell align="center">
                    {new Date(n.createdAt).toLocaleString("he-IL")}
                  </TableCell>
                  <TableCell align="center">
                    {new Date(n.updatedAt).toLocaleString("he-IL")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default Dashboard;
