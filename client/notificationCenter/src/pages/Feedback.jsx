import { useEffect, useState } from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Select,
  MenuItem,
  TextField,
  Typography,
  FormControl,
  InputLabel,
} from "@mui/material";

export default function FeedbackList() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("http://localhost:3000/notification/api/feedbacks")
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) {
          setFeedbacks(data.data);
          setFiltered(data.data);
        }
      });
  }, []);

  useEffect(() => {
    let result = feedbacks;

    if (roleFilter) {
      result = result.filter((f) => f.role === roleFilter);
    }

    if (ratingFilter) {
      result = result.filter((f) => f.rating === Number(ratingFilter));
    }

    if (search) {
      result = result.filter((f) =>
        f.comment?.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFiltered(result);
  }, [roleFilter, ratingFilter, search, feedbacks]);

  return (
    <Box p={4}>
      <Typography variant="h4" mb={3}>
        ניהול משובים
      </Typography>

      {/* Filters */}
      <Box display="flex" gap={2} mb={4} flexWrap="wrap">
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>סוג שולח</InputLabel>
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            label="סוג שולח"
          >
            <MenuItem value="">הצג את כולם</MenuItem>
            <MenuItem value="user">משתמש</MenuItem>
            <MenuItem value="therapist">מטפל</MenuItem>
            <MenuItem value="system">מערכת</MenuItem>
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>דירוג</InputLabel>
          <Select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            label="דירוג"
          >
            <MenuItem value="">כל הדירוגים</MenuItem>
            {[1, 2, 3, 4, 5].map((n) => (
              <MenuItem key={n} value={n}>
                דירוג {n}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          label="חיפוש בתגובות"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          variant="outlined"
          sx={{ minWidth: 250 }}
        />
      </Box>

      {/* Table */}
      <TableContainer component={Paper} sx={{ maxHeight: 500 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>תאריך</TableCell>
              <TableCell>שולח</TableCell>
              <TableCell>דירוג</TableCell>
              <TableCell>תגובה</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((f) => (
              <TableRow key={f._id} hover>
                <TableCell>{new Date(f.createdAt).toLocaleString()}</TableCell>
                <TableCell>{f.role}</TableCell>
                <TableCell>{f.rating}</TableCell>
                <TableCell>{f.comment || "-"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
