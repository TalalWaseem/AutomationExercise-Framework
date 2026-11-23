
import { User } from '../types/user.types';

export function createUser(): User {

    const uniqueId = `${Date.now()}_${Math.floor(Math.random() * 100000)}`;

    return {
        name: `Test User ${uniqueId}`,
        email: `testuser_${uniqueId}@example.com`,
        password: `Test@${uniqueId}`,
        title: 'Mr',
        birth_date: '10',
        birth_month: 'May',
        birth_year: '1995',
        firstname: 'Test',
        lastname: 'Automation',
        company: 'QA Automation',
        address1: '123 Test Street',
        address2: 'Test Area',
        country: 'United States',
        zipcode: '10001',
        state: 'New York',
        city: 'New York',
        mobile_number: '1234567890'
    };
}
