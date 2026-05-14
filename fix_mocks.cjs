const fs = require('fs');
const glob = require('glob');
const files = glob.sync('src/pages/*.test.jsx');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  const regex = /vi\.mock\('\.\.\/context\/AuthContext', \(\) => \(\{\n\s*useAuth: \(\) => \(\{\s*user:\s*(\{([^}]+)\})\s*\}\)\n\}\)\)/g;
  
  content = content.replace(regex, (match, userObj) => {
    return `vi.mock('../context/AuthContext', () => {
  const mockUser = ${userObj};
  return { useAuth: () => ({ user: mockUser }) };
})`;
  });
  
  fs.writeFileSync(file, content);
});
console.log('Fixed useAuth mocks in all test files.');
