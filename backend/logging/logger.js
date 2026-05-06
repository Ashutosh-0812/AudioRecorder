function write(level, message) {
  const line = `${new Date().toISOString()} [${level}] ${message}`;

  if (level === 'error') {
    console.error(line);
    return;
  }

  console.log(line);
}

function info(message) {
  write('info', message);
}

function error(message) {
  write('error', message);
}

module.exports = { info, error };
