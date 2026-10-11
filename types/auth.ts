/*
interfases espejo de los DTO's de AuthController
*/

//reflejar el RegisterRequest.java
export interface RegisterRequest {
    username: string;
    password: string;
    email: string;
    address: string;
    phone: string;
}

//reflejar el LoginRequest.java
export interface LoginRequest {
    username: string;
    password: string;
}

//reflejar el RefreshTokenRequest 
export interface RefreshTokenRequest {
    refreshToken: string;
}

//reflejar el AuthResponse
export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
}

export interface UserData {
username: string;
userId: number;
role: string;
email: string;    
}

export interface CustomJwtPayload {
    sub: string;
    userId: string;
    role: string;
    email: string;
    iat: number;
    exp: number;
}