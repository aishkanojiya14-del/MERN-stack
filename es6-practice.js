
// 1. let and const
let name = "Althea";
const branch = "AI Engineering";

// 2. Arrow Function
const add = (a, b) => a + b;
console.log(add(5, 3));

// 3. Template Literals
console.log(`Hello ${name}`);

// 4. Default Parameters
function greet(user = "Guest") {
    return `Hello ${user}`;
}
console.log(greet());

// 5. Destructuring
const student = { name: "Althea", age: 19 };
const { age } = student;
console.log(age);

// 6. Spread Operator
const arr = [1, 2, 3];
const newArr = [...arr, 4, 5];
console.log(newArr);

// 7. Class
class Car {
    constructor(name) {
        this.name = name;
    }
}
const myCar = new Car("Tesla");
console.log(myCar.name);
