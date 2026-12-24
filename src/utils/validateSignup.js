// Include combining marks and joiners used in names written in Indian scripts.
const namePattern = /^\p{L}[\p{L}\p{M}\p{Join_Control} .'’-]*$/u;

export function validateSignup({ firstName, lastName, phone, password }) {
  if (!namePattern.test(firstName.trim())) {
    return { field: "firstName", message: "Enter a first name without numbers or symbols." };
  }
  if (!namePattern.test(lastName.trim())) {
    return { field: "lastName", message: "Enter a last name without numbers or symbols." };
  }
  // Check the entire value. Truncating a long paste could register another number.
  if (!/^[0-9]{10}$/.test(phone)) {
    return { field: "phone", message: "Enter exactly 10 digits, without spaces or +91." };
  }
  if (!password.trim() || password.length < 6) {
    return { field: "password", message: "Enter a password of at least 6 characters, not just spaces." };
  }
  return null;
}
