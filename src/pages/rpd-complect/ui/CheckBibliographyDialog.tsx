import CloseIcon from "@mui/icons-material/Close";
import RefreshIcon from "@mui/icons-material/Refresh";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import {
  checkBibliography,
  CheckBibliographyResponse,
} from "../api/api";

interface CheckBibliographyDialogProps {
  open: boolean;
  complectId: string;
  onClose: () => void;
}

const cleanBookText = (book: string) =>
  book
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export function CheckBibliographyDialog({
  open,
  complectId,
  onClose,
}: CheckBibliographyDialogProps) {
  const [result, setResult] = useState<CheckBibliographyResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState("");

  const loadBibliographyCheck = useCallback(async () => {
    if (!complectId) return;

    try {
      setIsLoading(true);
      setErrorText("");

      const data = await checkBibliography(complectId);
      setResult(data);
    } catch (error) {
      console.error("Ошибка проверки библиографии:", error);
      setErrorText("Не удалось выполнить проверку библиографии");
    } finally {
      setIsLoading(false);
    }
  }, [complectId]);

  useEffect(() => {
    if (open) {
      loadBibliographyCheck();
    }
  }, [open, loadBibliographyCheck]);

  const oldBooks = result?.oldBooks ?? [];
  const hasOldBooks = oldBooks.length > 0;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        Проверка библиографии

        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {isLoading && (
          <Box
            sx={{
              py: 5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
            }}
          >
            <CircularProgress size={28} />
            <Typography>
              Проверяется список литературы по дисциплинам...
            </Typography>
          </Box>
        )}

        {!isLoading && errorText && (
          <Alert severity="error">{errorText}</Alert>
        )}

        {!isLoading && !errorText && result && (
          <Box>
            <Box
              sx={{
                mb: 2,
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <Chip
                label={`Проверено дисциплин: ${result.checkedDisciplinesCount}`}
                variant="outlined"
              />
              <Chip
                label={`Книг старше 5 лет: ${result.oldBooksCount}`}
                color={hasOldBooks ? "warning" : "success"}
                variant="outlined"
              />
            </Box>

            {!hasOldBooks ? (
              <Alert severity="success">
                Книг старше 5 лет не найдено. Библиография соответствует
                требованию.
              </Alert>
            ) : (
              <>
                <Alert severity="warning" sx={{ mb: 2 }}>
                  Найдены источники старше 5 лет. Проверьте список литературы
                  по указанным дисциплинам.
                </Alert>

                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>
                          Дисциплина
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          Тип литературы
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          Книга
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }} align="center">
                          Год
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }} align="center">
                          Возраст
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          Статус
                        </TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {oldBooks.map((item, index) => (
                        <TableRow key={`${item.discipline}-${item.year}-${index}`}>
                          <TableCell>{item.discipline}</TableCell>
                          <TableCell>{item.type}</TableCell>
                          <TableCell>{cleanBookText(item.book)}</TableCell>
                          <TableCell align="center">{item.year}</TableCell>
                          <TableCell align="center">{item.age} лет</TableCell>
                          <TableCell>
                            <Chip
                              label={item.status}
                              color="warning"
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button
          startIcon={<RefreshIcon />}
          onClick={loadBibliographyCheck}
          disabled={isLoading}
        >
          Проверить снова
        </Button>
        <Button variant="contained" onClick={onClose}>
          Закрыть
        </Button>
      </DialogActions>
    </Dialog>
  );
}