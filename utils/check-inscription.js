export const checkEmail = (email) => {
  let regex = /^[a-z0-9._-]+@[a-z0-9._-]+\.[a-z]{2,6}$/;
  if (!email.includes("@") || !email.includes(".") || !regex.test(email)) {
    return false;
  }
  return true;
};

export const checkBirthday = (birthday) => {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  const yearOfBirth = parseInt(birthday.substring(0, 4), 10);
  const monthOfBirth = parseInt(birthday.substring(5, 7), 10);
  const dayOfBirth = parseInt(birthday.substring(8, 10), 10);

  let age = currentYear - yearOfBirth;

  if (
    currentMonth < monthOfBirth ||
    (currentMonth === monthOfBirth && currentDay < dayOfBirth)
  ) {
    age--;
  }
  return age >= 18 && age < 100;
};
