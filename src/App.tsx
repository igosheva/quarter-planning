import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Avatar,
  Box,
  CircularProgress,
  Button,
  TextField,
  InputAdornment,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Link,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

const GET_ENDPOINT =
  "https://igosheva.app.n8n.cloud/webhook/2bf33f2b-b89b-43f1-a035-04ad999c46aa";
const POST_ENDPOINT =
  "https://igosheva.app.n8n.cloud/webhook/402dab5f-e431-4ef1-b26d-75dc74f73177";

type Employee = {
  "Табельный номер"?: string | number;
  ФИО?: string | number;
  Должность?: string | number;
  Капасити?: string | number;
  Отпуск?: string | number;
  Фото?: string | number;
  Фото_w400?: string | number;
  Аккаунт?: string | number;
};

type EmployeeForm = {
  ФИО: string;
  Должность: string;
  Капасити: string;
  Отпуск: string;
  Фото: string;
  Аккаунт: string;
};

type EmployeeEditForm = {
  Капасити: string;
  Отпуск: string;
};

type FormField = keyof EmployeeForm;

const normalizeEmployees = (data: unknown): Employee[] =>
  Array.isArray(data) ? data : [];

const toText = (value: unknown) =>
  value === null || value === undefined ? "" : String(value);

const toImageSrc = (value: unknown) =>
  typeof value === "string" && value.trim().length > 0 ? value : undefined;

const getEmployeeKey = (emp: Employee, index: number) => {
  const id = toText(emp["Табельный номер"]).trim();
  if (id) return id;

  const name = toText(emp["ФИО"]).trim() || "employee";
  return `${name}-${index}`;
};

const EmployeesPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filter, setFilter] = useState("");
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);

  const [openAdd, setOpenAdd] = useState(false);
  const [selectedEmployeeKey, setSelectedEmployeeKey] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [editFormData, setEditFormData] = useState<EmployeeEditForm>({
    Капасити: "",
    Отпуск: "",
  });
  const [formData, setFormData] = useState<EmployeeForm>({
    ФИО: "",
    Должность: "",
    Капасити: "",
    Отпуск: "",
    Фото: "",
    Аккаунт: "",
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async (filterParam = "") => {
    setLoading(true);
    setLoadError("");
    const url =
      filterParam && filterParam.trim().length > 0
        ? `${GET_ENDPOINT}?filter=${encodeURIComponent(filterParam)}`
        : GET_ENDPOINT;

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Не удалось загрузить сотрудников");

      const data = normalizeEmployees(await response.json());
      setEmployees(data);
      setFilteredEmployees(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Неизвестная ошибка загрузки";
      setEmployees([]);
      setFilteredEmployees([]);
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    fetchEmployees(filter);
  };

  const handleResetFilter = () => {
    setFilter("");
    fetchEmployees();
  };

  const handleOpenAdd = () => {
    setFormData({
      ФИО: "",
      Должность: "",
      Капасити: "",
      Отпуск: "",
      Фото: "",
      Аккаунт: "",
    });
    setOpenAdd(true);
  };

  const handleCloseAdd = () => setOpenAdd(false);

  const handleFormChange =
    (field: FormField) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSave = async () => {
    try {
      const dataToSend: Employee = {
        ФИО: formData.ФИО,
        Должность: formData.Должность,
        Капасити: String(formData.Капасити),
        Отпуск: String(formData.Отпуск),
        Фото: formData.Фото,
        Аккаунт: formData.Аккаунт,
      };

      const response = await fetch(POST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) throw new Error("Ошибка при сохранении");

      setFilteredEmployees((prev) => [dataToSend, ...prev]);
      setEmployees((prev) => [dataToSend, ...prev]);
      setOpenAdd(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Неизвестная ошибка";
      alert("Ошибка при отправке данных: " + message);
    }
  };

  const handleAccountClick = (accountUrl: Employee["Аккаунт"] = "") => {
    const url = toText(accountUrl).trim();
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const handleOpenEmployee = (emp: Employee, index: number) => {
    setSelectedEmployeeKey(getEmployeeKey(emp, index));
    setSelectedEmployee(emp);
    setEditFormData({
      Капасити: toText(emp["Капасити"]),
      Отпуск: toText(emp["Отпуск"]),
    });
  };

  const handleCloseEmployee = () => {
    setSelectedEmployeeKey("");
    setSelectedEmployee(null);
  };

  const handleEditFormChange =
    (field: keyof EmployeeEditForm) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setEditFormData((prev) => ({ ...prev, [field]: e.target.value }));

  const updateEmployee = (emp: Employee, index: number) =>
    getEmployeeKey(emp, index) === selectedEmployeeKey
      ? {
          ...emp,
          Капасити: editFormData.Капасити,
          Отпуск: editFormData.Отпуск,
        }
      : emp;

  const handleSaveEmployeeChanges = () => {
    setEmployees((prev) => prev.map(updateEmployee));
    setFilteredEmployees((prev) => prev.map(updateEmployee));
    handleCloseEmployee();
  };

  // Функция для форматирования kapasити в проценты
  const formatCapacity = (capacity: Employee["Капасити"]) => {
    if (capacity === undefined || capacity === "" || Number.isNaN(Number(capacity))) {
      return "—";
    }
    const num = Number(capacity);
    return num >= 0 && num <= 100 ? `${num}%` : "—";
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 4 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 3,
        }}
      >
        <Typography variant="h4" component="h1">
          Команда Tradex
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          color="primary"
          onClick={handleOpenAdd}
        >
          Добавить сотрудника
        </Button>
      </Box>

      <Stack
        direction="row"
        spacing={2}
        sx={{ mb: 4, maxWidth: 700, alignItems: "center" }}
      >
        <TextField
          fullWidth
          variant="outlined"
          size="small"
          placeholder="ФИО или должность"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleFilter();
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
        <Button
          variant="outlined"
          startIcon={<SearchIcon />}
          onClick={handleFilter}
        >
          Искать
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          onClick={handleResetFilter}
        >
          Сбросить фильтр
        </Button>
      </Stack>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 3,
          justifyContent: "center",
        }}
      >
        {loadError && (
          <Typography color="error" sx={{ width: "100%", textAlign: "center" }}>
            {loadError}
          </Typography>
        )}

        {!loadError && filteredEmployees.length === 0 && (
          <Typography color="text.secondary">Сотрудники не найдены</Typography>
        )}

        {filteredEmployees.map((emp, index) => (
          <Card
            key={getEmployeeKey(emp, index)}
            onClick={() => handleOpenEmployee(emp, index)}
            sx={{
              width: 280,
              borderRadius: 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              p: 2,
              cursor: "pointer",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: 8,
              },
            }}
            elevation={4}
          >
            <Avatar
              src={toImageSrc(emp["Фото_w400"]) || toImageSrc(emp["Фото"])}
              alt={toText(emp["ФИО"]) || "Сотрудник"}
              sx={{ width: 96, height: 96, mb: 2 }}
            />
            <CardContent sx={{ textAlign: "center" }}>
              <Typography variant="h6" component="div" gutterBottom>
                {toText(emp["ФИО"]) || "Без имени"}
              </Typography>
              <Typography variant="body2" gutterBottom>
                {toText(emp["Должность"]) || "Должность не указана"}
              </Typography>
              <Typography variant="body2">
                <b>Аккаунт:</b>{" "}
                {emp["Аккаунт"] ? (
                  <Link
                    component="button"
                    variant="body2"
                    underline="hover"
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      handleAccountClick(emp["Аккаунт"]);
                    }}
                    sx={{
                      cursor: "pointer",
                      color: "primary.main",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.5,
                    }}
                  >
                    ссылка
                    <OpenInNewIcon fontSize="small" />
                  </Link>
                ) : (
                  "—"
                )}
              </Typography>
              <Typography variant="body2">
                <b>Капасити:</b> {formatCapacity(emp["Капасити"])}
              </Typography>
              <Typography variant="body2">
                <b>Отпуск:</b> {toText(emp["Отпуск"]) || "—"}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Dialog open={openAdd} onClose={handleCloseAdd} maxWidth="sm" fullWidth>
        <DialogTitle>Добавить сотрудника</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="ФИО"
              value={formData["ФИО"]}
              onChange={handleFormChange("ФИО")}
              fullWidth
            />
            <TextField
              label="Должность"
              value={formData["Должность"]}
              onChange={handleFormChange("Должность")}
              fullWidth
            />
            <TextField
              label="Капасити"
              value={formData["Капасити"]}
              onChange={handleFormChange("Капасити")}
              fullWidth
            />
            <TextField
              label="Отпуск"
              value={formData["Отпуск"]}
              onChange={handleFormChange("Отпуск")}
              fullWidth
            />
            <TextField
              label="Фото (ссылка)"
              value={formData["Фото"]}
              onChange={handleFormChange("Фото")}
              fullWidth
            />
            <TextField
              label="Аккаунт"
              value={formData["Аккаунт"]}
              onChange={handleFormChange("Аккаунт")}
              fullWidth
              helperText="Введите URL аккаунта (например, https://example.com)"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAdd}>Отмена</Button>
          <Button variant="contained" onClick={handleSave}>
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(selectedEmployee)}
        onClose={handleCloseEmployee}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{toText(selectedEmployee?.["ФИО"]) || "Сотрудник"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Должность
              </Typography>
              <Typography variant="body1">
                {toText(selectedEmployee?.["Должность"]) || "Не указана"}
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Аккаунт
              </Typography>
              <Typography variant="body1">
                {toText(selectedEmployee?.["Аккаунт"]) || "—"}
              </Typography>
            </Box>
            <TextField
              label="Капасити"
              value={editFormData["Капасити"]}
              onChange={handleEditFormChange("Капасити")}
              fullWidth
            />
            <TextField
              label="Отпуск"
              value={editFormData["Отпуск"]}
              onChange={handleEditFormChange("Отпуск")}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEmployee}>Отмена</Button>
          <Button variant="contained" onClick={handleSaveEmployeeChanges}>
            Сохранить изменения
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EmployeesPage;
